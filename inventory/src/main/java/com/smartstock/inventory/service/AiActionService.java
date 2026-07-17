package com.smartstock.inventory.service;

import com.smartstock.inventory.dto.ParsedActionDTO;
import com.smartstock.inventory.entity.Product;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AiActionService {

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    private static final String PRIMARY_MODEL_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent";
    private static final String FALLBACK_MODEL_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent";

    // Tells Gemini to ONLY output JSON matching this shape — no prose, no markdown fences.
    private static final String ACTION_PARSE_PROMPT = """
            You are a command parser for a shop inventory app. Convert the owner's message
            into ONLY a JSON object (no markdown, no explanation) with this exact shape:
            {
              "actionType": "ADD_STOCK" | "REDUCE_STOCK" | "UPDATE_PRICE" | "ADD_PRODUCT" | "UNKNOWN",
              "productName": "<the product name mentioned, best guess spelling>",
              "quantity": <integer or null>,
              "price": <number or null>
            }
            IMPORTANT: Indian grocery/pharmacy product names often already contain a number,
            like "Salt 1kg", "Basmati Rice 25kg", "Sunflower Oil 15L", "Toor Dal 10kg". That
            number is PART OF THE PRODUCT NAME, not the action quantity. The action quantity
            is a SEPARATE number the owner mentions for how many units to add/reduce — usually
            appearing right after words like "add", "reduce", "sold", or before "units"/"bottles"/"packets".
            Examples:
            - "Add 20 Coke bottles" -> ADD_STOCK, productName "Coke", quantity 20
            - "add 5 stocks in salt 10 kg" -> ADD_STOCK, productName "salt 10 kg", quantity 5
            - "add 5 stock to Basmati Rice 25kg" -> ADD_STOCK, productName "Basmati Rice 25kg", quantity 5
            - "Reduce rice by 5 units" / "sold 5 rice" -> REDUCE_STOCK, productName "rice", quantity 5
            - "Update rice price to 60" / "rice 60 rupees" -> UPDATE_PRICE, productName "rice", price 60
            - "Add new product Maggi Noodles, price 14, stock 50" -> ADD_PRODUCT, productName "Maggi Noodles", price 14, quantity 50
            When the message clearly mentions adding/reducing stock or updating a price, ALWAYS
            pick the matching actionType even if the product name itself contains a number —
            never fall back to UNKNOWN just because a number appears in the product name.
            Polite or question-style phrasing like "can you add 20 stocks in salt", "please add
            20 salt stock", "could you update rice price to 60" are STILL commands — parse them
            the same as a direct instruction. Only use "UNKNOWN" for genuine questions asking
            HOW to do something (e.g. "how do I add stock?") or messages unrelated to
            stock/price/adding a product.
            Output ONLY the JSON object, nothing else.
            """;

    private final ProductService productService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public AiActionService(ProductService productService) {
        this.productService = productService;
    }

    @SuppressWarnings("unchecked")
    public ParsedActionDTO parseCommand(String userMessage, Long ownerId, String businessType, String branchName) {
        RestTemplate restTemplate = new RestTemplate();
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("x-goog-api-key", geminiApiKey);

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of("role", "user", "parts", List.of(
                                Map.of("text", ACTION_PARSE_PROMPT + "\n\nOwner's message: " + userMessage)
                        ))
                ),
                "generationConfig", Map.of("responseMimeType", "application/json")
        );
        HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);

        String rawJson = null;
        List<String> modelUrls = List.of(PRIMARY_MODEL_URL, FALLBACK_MODEL_URL);
        for (int i = 0; i < modelUrls.size(); i++) {
            try {
                ResponseEntity<Map> response = restTemplate.postForEntity(modelUrls.get(i), request, Map.class);
                rawJson = extractText(response.getBody());
                break;
            } catch (Exception e) {
                System.err.println("AiActionService Gemini error (model " + (i + 1) + "): " + e.getMessage());
                boolean canFallback = i < modelUrls.size() - 1
                        && e.getMessage() != null
                        && (e.getMessage().contains("503") || e.getMessage().contains("404") || e.getMessage().contains("429"));
                if (!canFallback) {
                    return unknownAction("Sorry, I couldn't understand that right now. Please try again.");
                }
            }
        }

        if (rawJson == null) {
            return unknownAction("Sorry, I couldn't understand that right now. Please try again.");
        }

        Map<String, Object> parsed;
        try {
            parsed = objectMapper.readValue(rawJson, Map.class);
        } catch (Exception e) {
            return unknownAction("Sorry, I didn't understand that command. Try something like 'Add 20 Coke bottles'.");
        }

        String actionType = (String) parsed.getOrDefault("actionType", "UNKNOWN");
        String productName = (String) parsed.get("productName");
        Integer quantity = parsed.get("quantity") != null ? ((Number) parsed.get("quantity")).intValue() : null;
        BigDecimal price = parsed.get("price") != null ? BigDecimal.valueOf(((Number) parsed.get("price")).doubleValue()) : null;

        ParsedActionDTO dto = new ParsedActionDTO();
        dto.setActionType(actionType);
        dto.setProductName(productName);
        dto.setQuantity(quantity);
        dto.setPrice(price);
        dto.setBusinessType(businessType);
        dto.setBranchName(branchName);
        dto.setOwnerId(ownerId);

        if ("UNKNOWN".equals(actionType)) {
            dto.setConfirmationMessage(null);
            dto.setNeedsClarification(true);
            dto.setClarificationMessage("I can help with adding stock, updating prices, or adding new products. " +
                    "Try: \"Add 20 Coke bottles\" or \"Update rice price to 60\".");
            return dto;
        }

        // ADD_PRODUCT doesn't need to match an existing product
        if ("ADD_PRODUCT".equals(actionType)) {
            dto.setConfirmationMessage(String.format(
                    "Add new product \"%s\" — price ₹%s, starting stock %s? This will be added to your inventory.",
                    productName, price != null ? price : "0", quantity != null ? quantity : 0));
            return dto;
        }

        // ADD_STOCK / REDUCE_STOCK / UPDATE_PRICE need to resolve an actual product
        if (productName == null || productName.isBlank()) {
            dto.setNeedsClarification(true);
            dto.setClarificationMessage("Which product did you mean? Please mention the product name.");
            return dto;
        }

        List<Product> matches = productService.searchByName(productName, ownerId);
        if (matches.isEmpty()) {
            dto.setNeedsClarification(true);
            dto.setClarificationMessage("I couldn't find a product called \"" + productName + "\" in your inventory. " +
                    "Check the spelling, or add it first from the Products page.");
            return dto;
        }
        if (matches.size() > 1) {
            dto.setNeedsClarification(true);
            dto.setMatchedProductOptions(matches.stream().map(Product::getProductName).collect(Collectors.toList()));
            dto.setClarificationMessage("I found multiple matching products. Which one did you mean: " +
                    matches.stream().map(Product::getProductName).collect(Collectors.joining(", ")) + "?");
            return dto;
        }

        Product matched = matches.get(0);
        dto.setProductId(matched.getProductId());
        dto.setProductName(matched.getProductName());

        switch (actionType) {
            case "ADD_STOCK" -> dto.setConfirmationMessage(String.format(
                    "Add %d units to \"%s\"? Current stock: %d → New stock: %d",
                    quantity, matched.getProductName(), matched.getCurrentStock(), matched.getCurrentStock() + quantity));
            case "REDUCE_STOCK" -> dto.setConfirmationMessage(String.format(
                    "Reduce %d units from \"%s\"? Current stock: %d → New stock: %d",
                    quantity, matched.getProductName(), matched.getCurrentStock(), Math.max(0, matched.getCurrentStock() - quantity)));
            case "UPDATE_PRICE" -> dto.setConfirmationMessage(String.format(
                    "Update \"%s\" price from ₹%s to ₹%s?",
                    matched.getProductName(), matched.getPrice(), price));
            default -> dto.setNeedsClarification(true);
        }

        return dto;
    }

    // Executes a previously-parsed and owner-confirmed action.
    public String executeAction(ParsedActionDTO dto) {
        try {
            switch (dto.getActionType()) {
                case "ADD_STOCK" -> {
                    Product updated = productService.adjustStock(dto.getProductId(), dto.getQuantity());
                    return "✅ Added " + dto.getQuantity() + " units to " + updated.getProductName() +
                            ". New stock: " + updated.getCurrentStock();
                }
                case "REDUCE_STOCK" -> {
                    Product updated = productService.adjustStock(dto.getProductId(), -dto.getQuantity());
                    return "✅ Reduced " + dto.getQuantity() + " units from " + updated.getProductName() +
                            ". New stock: " + updated.getCurrentStock();
                }
                case "UPDATE_PRICE" -> {
                    Product updated = productService.updatePrice(dto.getProductId(), dto.getPrice());
                    return "✅ " + updated.getProductName() + " price updated to ₹" + updated.getPrice();
                }
                case "ADD_PRODUCT" -> {
                    Product created = productService.quickAddProduct(
                            dto.getProductName(), dto.getPrice(), dto.getQuantity(),
                            null, dto.getBusinessType(), dto.getOwnerId(), dto.getBranchName());
                    return "✅ New product \"" + created.getProductName() + "\" added with stock " +
                            created.getCurrentStock() + ". You can add category/supplier from the Products page.";
                }
                default -> {
                    return "Sorry, I couldn't complete that action.";
                }
            }
        } catch (Exception e) {
            System.err.println("Action execution error: " + e.getMessage());
            return "Something went wrong while performing that action. Please try again or use the Products page.";
        }
    }

    private ParsedActionDTO unknownAction(String message) {
        ParsedActionDTO dto = new ParsedActionDTO();
        dto.setActionType("UNKNOWN");
        dto.setNeedsClarification(true);
        dto.setClarificationMessage(message);
        return dto;
    }

    @SuppressWarnings("unchecked")
    private String extractText(Map<String, Object> body) {
        List<Map<String, Object>> candidates = (List<Map<String, Object>>) body.get("candidates");
        Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
        List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
        return (String) parts.get(0).get("text");
    }
}
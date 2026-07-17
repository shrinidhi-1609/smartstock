package com.smartstock.inventory.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
public class AiAssistantService {

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    private static final String PRIMARY_MODEL_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent";

    private static final String FALLBACK_MODEL_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent";

    private static final String SYSTEM_CONTEXT = """
            You are the in-app assistant for SmartStock, an inventory management system.
            You help shop owners and staff understand how to use the app, AND answer questions
            about their actual business data (low stock, top selling products) when that data
            is provided to you below. Keep answers short, step-by-step, and in simple language.
            Do NOT use markdown formatting like ** for bold or # for headings — reply in plain text only.

            Key features you can explain:
            - Adding a product: Products page -> "Add Product" button -> fill name, category,
              price, stock, reorder level, supplier, business type -> Save.
            - Bulk upload: Products page -> "Bulk Upload" button -> upload a CSV/Excel file with
              columns productName, description, price, currentStock, reorderLevel, businessType,
              categoryName, supplierName, branchName.
            - Editing/reducing stock: Products page -> click the edit (pencil) icon next to a
              product -> change stock/price -> Save.
            - Low stock alerts: shown on the dashboard when currentStock <= reorderLevel.
            - Staff login: staff log in with their assigned branch; they only see that branch's data.

            If the owner asks an analytics question (low stock, top selling, sales, revenue) and
            live data is provided below, answer using ONLY that data — do not invent numbers.
            If no live data is provided and the question needs it, say you don't have that data
            handy right now and suggest checking the Dashboard or Alerts page.
            If a question is unrelated to using this app or its data, politely say you can only
            help with SmartStock usage and business data questions.
            """;

    private final AnalyticsQueryService analyticsQueryService;

    public AiAssistantService(AnalyticsQueryService analyticsQueryService) {
        this.analyticsQueryService = analyticsQueryService;
    }

    // Maps browser voice-language codes to a plain language name for the prompt
    private String languageName(String langCode) {
        if (langCode == null) return "English";
        return switch (langCode) {
            case "ta-IN" -> "Tamil";
            case "hi-IN" -> "Hindi";
            case "te-IN" -> "Telugu";
            case "kn-IN" -> "Kannada";
            case "ml-IN" -> "Malayalam";
            case "mr-IN" -> "Marathi";
            case "gu-IN" -> "Gujarati";
            case "bn-IN" -> "Bengali";
            case "pa-IN" -> "Punjabi";
            default -> "English";
        };
    }

    public String getGuidance(String userMessage, Long ownerId, String businessType, String language) {
        RestTemplate restTemplate = new RestTemplate();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("x-goog-api-key", geminiApiKey);

        String analyticsSummary = analyticsQueryService.buildAnalyticsSummary(ownerId, businessType);
        String langInstruction = "\n\nIMPORTANT: Reply in " + languageName(language) + " language, in plain text, no markdown symbols.";

        String fullPrompt = SYSTEM_CONTEXT +
                (analyticsSummary.isBlank() ? "" : "\n\nLIVE BUSINESS DATA:\n" + analyticsSummary) +
                langInstruction +
                "\n\nUser question: " + userMessage;

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of("role", "user", "parts", List.of(
                                Map.of("text", fullPrompt)
                        ))
                )
        );

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);

        List<String> modelUrls = List.of(PRIMARY_MODEL_URL, FALLBACK_MODEL_URL);

        for (int i = 0; i < modelUrls.size(); i++) {
            try {
                ResponseEntity<Map> response = restTemplate.postForEntity(modelUrls.get(i), request, Map.class);
                return extractReply(response.getBody());
            } catch (Exception e) {
                System.err.println("Gemini API error (model " + (i + 1) + "/" + modelUrls.size() + "): " + e.getMessage());
                boolean isOverloaded = e.getMessage() != null && e.getMessage().contains("503");
                boolean isUnavailable = e.getMessage() != null && e.getMessage().contains("404");
                boolean hasMoreModels = i < modelUrls.size() - 1;
                if ((isOverloaded || isUnavailable) && hasMoreModels) {
                    continue;
                }
                return "Sorry, I couldn't process that right now. Please try again in a moment.";
            }
        }
        return "Sorry, I couldn't process that right now. Please try again in a moment.";
    }

    @SuppressWarnings("unchecked")
    private String extractReply(Map<String, Object> body) {
        try {
            List<Map<String, Object>> candidates = (List<Map<String, Object>>) body.get("candidates");
            Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
            List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
            return (String) parts.get(0).get("text");
        } catch (Exception e) {
            return "Sorry, I didn't get a clear answer. Please rephrase your question.";
        }
    }
}
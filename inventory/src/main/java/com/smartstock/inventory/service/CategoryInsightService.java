package com.smartstock.inventory.service;

import com.smartstock.inventory.entity.Product;
import com.smartstock.inventory.entity.Sale;
import com.smartstock.inventory.repository.ProductRepository;
import com.smartstock.inventory.repository.SaleRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CategoryInsightService {

    @Autowired private ProductRepository productRepository;
    @Autowired private SaleRepository saleRepository;
    @Autowired private GeminiService geminiService;

    private final ObjectMapper mapper = new ObjectMapper();

    // 🔑 Simple month → festival calendar (Gregorian approximation — lunar festivals
    // shift year to year, but this is good enough for a "what's coming up" nudge).
    // Keywords are matched loosely against product/category names.
    private static final Map<Integer, String[]> FESTIVAL_CALENDAR = new HashMap<>();
    static {
        FESTIVAL_CALENDAR.put(1,  new String[]{"Pongal / Makar Sankranti", "sugarcane", "rice", "jaggery", "kitchenware", "sweets", "clothing"});
        FESTIVAL_CALENDAR.put(3,  new String[]{"Holi / Ugadi", "colors", "sweets", "festive wear", "snacks"});
        FESTIVAL_CALENDAR.put(4,  new String[]{"Tamil New Year / Vishu", "fruits", "festive wear", "gold", "sweets"});
        FESTIVAL_CALENDAR.put(8,  new String[]{"Onam / Krishna Janmashtami", "sweets", "decor", "flowers", "snacks"});
        FESTIVAL_CALENDAR.put(9,  new String[]{"Ganesh Chaturthi / Navratri", "sweets", "decor", "clothing", "snacks"});
        FESTIVAL_CALENDAR.put(10, new String[]{"Dussehra / Navratri", "clothing", "decor", "sweets", "gifts"});
        FESTIVAL_CALENDAR.put(11, new String[]{"Diwali", "sweets", "diyas", "gifts", "electronics", "clothing", "decor"});
        FESTIVAL_CALENDAR.put(12, new String[]{"Christmas / New Year", "gifts", "cakes", "decor", "clothing"});
    }

    public Map<String, Object> getInsights(String businessType, Long ownerId, Long categoryId) {
        List<Product> allProducts = productRepository.findByBusinessTypeAndOwnerId(businessType, ownerId);
        List<Product> categoryProducts = allProducts.stream()
                .filter(p -> p.getCategory() != null && p.getCategory().getCategoryId().equals(categoryId))
                .collect(Collectors.toList());

        List<Sale> allSales = saleRepository.findByProduct_BusinessType(businessType);
        LocalDateTime cutoff = LocalDateTime.now().minusDays(30);

        // ── Step 1: compute sales + effective rating per product ───────────
        List<Map<String, Object>> scored = new ArrayList<>();
        int maxSales = 1; // avoid divide-by-zero
        for (Product p : categoryProducts) {
            int unitsSold30d = allSales.stream()
                    .filter(s -> s.getProduct().getProductId().equals(p.getProductId()))
                    .filter(s -> s.getSaleDate() != null && s.getSaleDate().isAfter(cutoff))
                    .mapToInt(Sale::getQuantitySold)
                    .sum();
            maxSales = Math.max(maxSales, unitsSold30d);

            Map<String, Object> row = new HashMap<>();
            row.put("productId", p.getProductId());
            row.put("productName", p.getProductName());
            row.put("rating", p.getRating() != null ? p.getRating() : null);
            row.put("effectiveRating", p.getRating() != null ? p.getRating() : 3.0); // used only for scoring
            row.put("unitsSold30d", unitsSold30d);
            row.put("currentStock", p.getCurrentStock());
            row.put("expiryDate", p.getExpiryDate());
            scored.add(row);
        }

        // ── Step 2: combined score (rating 0-5 weighted 50%, normalized sales 50%) → sort descending ──
        final int finalMaxSales = maxSales;
        for (Map<String, Object> row : scored) {
            double rating = (double) row.get("effectiveRating");
            int sales = (int) row.get("unitsSold30d");
            double normalizedSales = (sales / (double) finalMaxSales) * 5.0; // scale to 0-5
            double combinedScore = (rating * 0.5) + (normalizedSales * 0.5);
            row.put("combinedScore", Math.round(combinedScore * 100.0) / 100.0);
        }
        scored.sort((a, b) -> Double.compare((double) b.get("combinedScore"), (double) a.get("combinedScore")));

        // ── Step 3: decide action deterministically (average sales as the bar) ──
        double avgSales = scored.stream().mapToInt(r -> (int) r.get("unitsSold30d")).average().orElse(0);
        for (Map<String, Object> row : scored) {
            double rating = (double) row.get("effectiveRating");
            int sales = (int) row.get("unitsSold30d");
            String action;
            if (rating >= 4.0 && sales < avgSales) {
                action = "INCREASE"; // well-liked, underselling — push it
            } else if (rating < 2.8 && sales >= avgSales) {
                action = "QUALITY_CHECK"; // selling despite poor rating — risk
            } else if (rating < 2.8 && sales < avgSales) {
                action = "DECREASE"; // weak on both fronts
            } else {
                action = "MAINTAIN"; // performing as expected
            }
            row.put("action", action);
        }

        // ── Step 4: expiry clearance candidates (expiring soon + below-average sales) ──
        List<Map<String, Object>> clearanceCandidates = new ArrayList<>();
        LocalDate today = LocalDate.now();
        for (Map<String, Object> row : scored) {
            LocalDate expiry = (LocalDate) row.get("expiryDate");
            int sales = (int) row.get("unitsSold30d");
            if (expiry != null) {
                long daysLeft = ChronoUnit.DAYS.between(today, expiry);
                if (daysLeft >= 0 && daysLeft <= 21 && sales < avgSales) {
                    Map<String, Object> c = new HashMap<>(row);
                    c.put("daysLeft", daysLeft);
                    clearanceCandidates.add(c);
                }
            }
        }

        // ── Step 5: festival suggestion for current month, matched to this category's products ──
        int currentMonth = today.getMonthValue();
        String[] festivalInfo = FESTIVAL_CALENDAR.get(currentMonth);
        List<String> festivalMatchedProducts = new ArrayList<>();
        String festivalName = null;
        if (festivalInfo != null) {
            festivalName = festivalInfo[0];
            Set<String> keywords = new HashSet<>(Arrays.asList(festivalInfo).subList(1, festivalInfo.length));
            for (Product p : categoryProducts) {
                String nameLower = p.getProductName().toLowerCase();
                boolean matches = keywords.stream().anyMatch(k -> nameLower.contains(k.toLowerCase()));
                if (matches) festivalMatchedProducts.add(p.getProductName());
            }
        }

        // ── Step 6: ONE Gemini call — reasoning text only (English + Tamil), numbers already decided ──
        String prompt = buildPrompt(scored, clearanceCandidates, festivalName, festivalMatchedProducts);
        String raw = geminiService.askGeminiRaw(prompt);
        String clean = raw.replaceAll("```json", "").replaceAll("```", "").trim();

        Map<String, Object> aiText;
        try {
            aiText = mapper.readValue(clean, Map.class);
        } catch (Exception e) {
            e.printStackTrace();
            aiText = Map.of();
        }

        // ── Step 7: merge Gemini's text with our computed numbers ──
        List<Map<String, Object>> productInsightsAi = (List<Map<String, Object>>) aiText.getOrDefault("productInsights", List.of());
        for (Map<String, Object> row : scored) {
            String name = (String) row.get("productName");
            Map<String, Object> match = productInsightsAi.stream()
                    .filter(r -> name.equals(r.get("productName")))
                    .findFirst().orElse(null);
            row.put("reasonEnglish", match != null ? match.get("reasonEnglish") : fallbackReason((String) row.get("action"), false));
            row.put("reasonTamil", match != null ? match.get("reasonTamil") : fallbackReason((String) row.get("action"), true));
        }

        Map<String, Object> festivalResult = new HashMap<>();
        Map<String, Object> festivalAi = (Map<String, Object>) aiText.get("festivalSuggestion");
        if (festivalName != null) {
            festivalResult.put("festivalName", festivalName);
            festivalResult.put("suggestedProducts", festivalMatchedProducts);
            festivalResult.put("reasonEnglish", festivalAi != null ? festivalAi.get("reasonEnglish") :
                    "Stock up on relevant items ahead of " + festivalName + ".");
            festivalResult.put("reasonTamil", festivalAi != null ? festivalAi.get("reasonTamil") :
                    festivalName + " வருகிறது — தொடர்புடைய பொருட்களை stock பண்ணி வையுங்கள்.");
        }

        List<Map<String, Object>> clearanceAi = (List<Map<String, Object>>) aiText.getOrDefault("clearanceSuggestions", List.of());
        for (Map<String, Object> c : clearanceCandidates) {
            String name = (String) c.get("productName");
            Map<String, Object> match = clearanceAi.stream()
                    .filter(r -> name.equals(r.get("productName")))
                    .findFirst().orElse(null);
            c.put("messageEnglish", match != null ? match.get("messageEnglish") :
                    "Limited time offer on " + name + " — grab it before it's gone!");
            c.put("messageTamil", match != null ? match.get("messageTamil") :
                    name + " மேல் இந்த வாரம் மட்டும் சிறப்பு தள்ளுபடி — சீக்கிரம் வாங்குங்கள்!");
        }

        Map<String, Object> result = new HashMap<>();
        result.put("products", scored);
        result.put("festival", festivalName != null ? festivalResult : null);
        result.put("clearance", clearanceCandidates);
        return result;
    }

    private String buildPrompt(List<Map<String, Object>> scored, List<Map<String, Object>> clearance,
                                String festivalName, List<String> festivalProducts) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are an inventory merchandising assistant for an Indian retail shop. ");
        sb.append("For each item below, write a SHORT one-line reason (in English AND Tamil) explaining the ");
        sb.append("action that has ALREADY been decided — do not change the action or invent numbers. ");
        sb.append("INCREASE = well-rated but underselling, promote it. QUALITY_CHECK = selling well despite low ");
        sb.append("rating, investigate quality/complaints. DECREASE = weak rating and weak sales, consider ");
        sb.append("phasing out. MAINTAIN = performing as expected, no change needed.\n\n");

        sb.append("Products:\n");
        for (Map<String, Object> row : scored) {
            sb.append(String.format("- %s | rating: %s | units sold (30d): %s | action: %s%n",
                    row.get("productName"), row.get("rating"), row.get("unitsSold30d"), row.get("action")));
        }

        if (!clearance.isEmpty()) {
            sb.append("\nProducts nearing expiry with slow sales (write a friendly customer-facing clearance ");
            sb.append("message for each, English AND Tamil, mentioning urgency/discount tone):\n");
            for (Map<String, Object> c : clearance) {
                sb.append(String.format("- %s | days left: %s | units sold (30d): %s%n",
                        c.get("productName"), c.get("daysLeft"), c.get("unitsSold30d")));
            }
        }

        if (festivalName != null) {
            sb.append("\nUpcoming festival: ").append(festivalName);
            sb.append(". Relevant products found in this category: ").append(String.join(", ", festivalProducts));
            sb.append(". Write a short reason (English AND Tamil) suggesting the shop increase stock of these ahead of the festival.\n");
        }

        sb.append("\nReturn ONLY valid JSON, no markdown fences, no extra text, in exactly this format:\n");
        sb.append("{\n");
        sb.append("  \"productInsights\": [{\"productName\": \"...\", \"reasonEnglish\": \"...\", \"reasonTamil\": \"...\"}],\n");
        sb.append("  \"clearanceSuggestions\": [{\"productName\": \"...\", \"messageEnglish\": \"...\", \"messageTamil\": \"...\"}],\n");
        sb.append("  \"festivalSuggestion\": {\"reasonEnglish\": \"...\", \"reasonTamil\": \"...\"}\n");
        sb.append("}\n");

        return sb.toString();
    }

    private String fallbackReason(String action, boolean tamil) {
        return switch (action) {
            case "INCREASE" -> tamil ? "நல்ல rating இருக்கு, aana sales குறைவா — promote பண்ணுங்க."
                                      : "Well-rated but underselling — worth promoting.";
            case "QUALITY_CHECK" -> tamil ? "Sales நல்லா இருக்கு aana rating குறைவு — quality check பண்ணுங்க."
                                           : "Selling well despite a low rating — worth a quality check.";
            case "DECREASE" -> tamil ? "Rating-um sales-um குறைவா இருக்கு — reduce பண்ணலாம்."
                                      : "Weak on both rating and sales — consider reducing stock.";
            default -> tamil ? "சரியா performance பண்ணுது — no change தேவை." : "Performing as expected — no change needed.";
        };
    }
}
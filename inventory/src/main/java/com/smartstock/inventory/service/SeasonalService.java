package com.smartstock.inventory.service;

import com.smartstock.inventory.entity.Product;
import com.smartstock.inventory.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class SeasonalService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private GeminiService geminiService;

    // Simple hardcoded festival calendar (month-day, name, relevant keywords)
    // 🔑 NEW: added Onam and Navratri/Dussehra (Pooja) — they were missing
    // before, so the calendar jumped straight from Independence Day to
    // Diwali, skipping the festivals that actually fall in between.
    // Note: Onam and Navratri dates shift a little year to year (lunar/
    // regional calendars) — these are approximate fixed dates; update them
    // each year if you want exact accuracy.
    private static final List<Object[]> FESTIVALS = List.of(
            new Object[]{1, 14, "Pongal", List.of("sweet", "rice", "sugarcane", "clothing", "kitchen")},
            new Object[]{3, 1, "Holi", List.of("color", "sweet", "snack")},
            new Object[]{8, 15, "Independence Day", List.of("flag", "decoration", "snack")},
            new Object[]{9, 5, "Onam", List.of("sweet", "banana", "kitchen", "clothing", "flower", "rice")},
            new Object[]{10, 2, "Navratri/Dussehra (Pooja)", List.of("sweet", "pooja", "gift", "clothing", "decoration", "flower")},
            new Object[]{10, 20, "Diwali", List.of("sweet", "light", "electronics", "clothing", "gift")},
            new Object[]{12, 25, "Christmas", List.of("cake", "gift", "decoration", "sweet")}
    );

    private static final Map<String, List<String>> SCENARIOS = Map.of(
            "flu_season", List.of("medicine", "tablet", "syrup", "mask", "sanitizer", "vitamin"),
            "monsoon", List.of("umbrella", "raincoat", "waterproof", "medicine"),
            "exam_season", List.of("notebook", "pen", "stationery", "snack", "energy"),
            "summer_heat", List.of("cold", "drink", "cotton", "sunscreen", "fan")
    );

    public String getFestivalRecommendation(String businessType, Long ownerId) {
        LocalDate today = LocalDate.now();
        Object[] nextFestival = findNextFestival(today);
        String festivalName = (String) nextFestival[2];
        long daysAway = (long) nextFestival[3];
        @SuppressWarnings("unchecked")
        List<String> keywords = (List<String>) nextFestival[4];

        List<Product> products = productRepository.findByBusinessTypeAndOwnerId(businessType, ownerId);
        List<Product> relevant = filterByKeywords(products, keywords);

        String context = "Upcoming festival: " + festivalName + " (in " + daysAway + " days). " +
                "Relevant products currently in stock: " + relevant.stream()
                .map(p -> p.getProductName() + " (stock: " + p.getCurrentStock() + ")")
                .limit(10).collect(Collectors.joining(", "));

        if (relevant.isEmpty()) {
            context += " No directly matching products found in current inventory for this festival category.";
        }

        String answer = geminiService.askGemini(
                "Give a short 2-3 sentence seasonal stocking recommendation for the upcoming festival, based on the data given. Suggest what to stock up on.",
                context
        );

        int confidence = calculateConfidence(relevant.size(), daysAway);
        return answer + "\n\n(AI Prediction Confidence: " + confidence + "%)";
    }

    public String getScenarioRecommendation(String businessType, Long ownerId, String scenarioKey) {
        List<String> keywords = SCENARIOS.getOrDefault(scenarioKey, List.of());
        String scenarioLabel = scenarioKey.replace("_", " ");

        List<Product> products = productRepository.findByBusinessTypeAndOwnerId(businessType, ownerId);
        List<Product> relevant = filterByKeywords(products, keywords);

        String context = "Simulated scenario: " + scenarioLabel + " demand spike. " +
                "Relevant products currently in stock: " + relevant.stream()
                .map(p -> p.getProductName() + " (stock: " + p.getCurrentStock() + ")")
                .limit(10).collect(Collectors.joining(", "));

        if (relevant.isEmpty()) {
            context += " No directly matching products found in current inventory for this scenario.";
        }

        String answer = geminiService.askGemini(
                "This is a SIMULATED illustrative scenario, not real detection. Give a short 2-3 sentence recommendation on what to stock up on if this scenario were to happen, based on the data given.",
                context
        );

        int confidence = calculateConfidence(relevant.size(), 0);
        return answer + "\n\n(Simulated AI Confidence: " + confidence + "%)";
    }

    // Simple heuristic — real ML illa, stock data availability அடிப்படையில் rule-based calculation
    private int calculateConfidence(int relevantProductCount, long daysAway) {
        int base = 60;
        int productBoost = Math.min(relevantProductCount * 3, 25);
        int recencyBoost = (daysAway > 0 && daysAway < 30) ? 10 : 0;
        return Math.min(base + productBoost + recencyBoost, 95);
    }

    private Object[] findNextFestival(LocalDate today) {
        Object[] closest = null;
        long minDays = Long.MAX_VALUE;

        for (Object[] f : FESTIVALS) {
            int month = (int) f[0];
            int day = (int) f[1];
            LocalDate festivalDate = LocalDate.of(today.getYear(), month, day);
            if (festivalDate.isBefore(today)) {
                festivalDate = festivalDate.plusYears(1);
            }
            long days = ChronoUnit.DAYS.between(today, festivalDate);
            if (days < minDays) {
                minDays = days;
                closest = new Object[]{month, day, f[2], days, f[3]};
            }
        }
        return closest;
    }

    private List<Product> filterByKeywords(List<Product> products, List<String> keywords) {
        return products.stream()
                .filter(p -> {
                    String name = p.getProductName() != null ? p.getProductName().toLowerCase() : "";
                    String desc = p.getDescription() != null ? p.getDescription().toLowerCase() : "";
                    String cat = p.getCategory() != null && p.getCategory().getCategoryName() != null
                            ? p.getCategory().getCategoryName().toLowerCase() : "";
                    return keywords.stream().anyMatch(k -> name.contains(k) || desc.contains(k) || cat.contains(k));
                })
                .collect(Collectors.toList());
    }
}
package com.smartstock.inventory.service;

import com.smartstock.inventory.entity.Category;
import com.smartstock.inventory.repository.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 🔑 NEW: Bulk-upload la user எந்த category name kொடுத்தாலும் (spelling
 * வேறு, phrasing வேறு, e.g. "Groceries" vs "Gourmet & World Food") —
 * idha existing DB categories vechு fuzzy match பண்ணி closest one-ku
 * assign பண்றோம். Nalla match கிடைக்காம போனா, andha பெயரில் ஒரு புது
 * category-யே auto-create பண்ணிடுவோம் — so product எப்போதும் skip
 * ஆகாம insert ஆகும்.
 */
@Service
public class CategoryMatcherService {

    @Autowired
    private CategoryRepository categoryRepository;

    // Idhுக்கு mேலே score varணும் nu than existing category-ku match pண்ணுவோம்.
    // Kீழே na, exact match illa nu decide pண்ணி புது category create pண்ணிடுவோம்.
    private static final double MATCH_THRESHOLD = 0.45;

    public Category resolveCategory(String rawCategoryName, String businessType) {
        if (rawCategoryName == null || rawCategoryName.trim().isEmpty()) {
            return null;
        }
        String input = rawCategoryName.trim();

        // 1) Exact match (case-insensitive) — fast path, same as before
        Category exact = categoryRepository.findByCategoryNameIgnoreCase(input).orElse(null);
        if (exact != null) {
            return exact;
        }

        // 2) Fuzzy match against all existing categories
        List<Category> allCategories = categoryRepository.findAll();
        Category bestMatch = null;
        double bestScore = 0.0;

        for (Category c : allCategories) {
            double score = similarity(input, c.getCategoryName());
            if (score > bestScore) {
                bestScore = score;
                bestMatch = c;
            }
        }

        if (bestMatch != null && bestScore >= MATCH_THRESHOLD) {
            System.out.println("Category fuzzy-matched: \"" + input + "\" -> \"" + bestMatch.getCategoryName()
                    + "\" (score=" + String.format("%.2f", bestScore) + ")");
            return bestMatch;
        }

        // 3) No good match — auto-create a new category with this name
        Category newCategory = new Category();
        newCategory.setCategoryName(input);
        newCategory.setBusinessType(businessType != null ? businessType : "supermarket");
        newCategory.setDescription("Auto-created during bulk upload");
        Category saved = categoryRepository.save(newCategory);
        System.out.println("Category auto-created: \"" + input + "\" (no match found, best score="
                + String.format("%.2f", bestScore) + ")");
        return saved;
    }

    // ── Similarity scoring: combines word-overlap + substring containment ──
    private double similarity(String a, String b) {
        String normA = normalize(a);
        String normB = normalize(b);

        if (normA.isEmpty() || normB.isEmpty()) return 0.0;
        if (normA.equals(normB)) return 1.0;

        // Containment: one fully inside the other (e.g. "grocery" inside "groceries store")
        double containmentScore = 0.0;
        if (normA.contains(normB) || normB.contains(normA)) {
            containmentScore = 0.75;
        }

        // Token (word) overlap — Jaccard similarity
        java.util.Set<String> tokensA = new java.util.HashSet<>(java.util.Arrays.asList(normA.split("\\s+")));
        java.util.Set<String> tokensB = new java.util.HashSet<>(java.util.Arrays.asList(normB.split("\\s+")));
        java.util.Set<String> union = new java.util.HashSet<>(tokensA);
        union.addAll(tokensB);
        java.util.Set<String> intersection = new java.util.HashSet<>(tokensA);
        intersection.retainAll(tokensB);
        double jaccard = union.isEmpty() ? 0.0 : (double) intersection.size() / union.size();

        // Character-level similarity (normalized Levenshtein distance)
        double levSim = 1.0 - ((double) levenshtein(normA, normB) / Math.max(normA.length(), normB.length()));

        // Best of the three signals wins
        return Math.max(containmentScore, Math.max(jaccard, levSim));
    }

    private String normalize(String s) {
        return s.toLowerCase()
                .replaceAll("[^a-z0-9\\s]", " ") // punctuation/symbols -> space
                .replaceAll("\\s+", " ")
                .trim();
    }

    private int levenshtein(String a, String b) {
        int[][] dp = new int[a.length() + 1][b.length() + 1];
        for (int i = 0; i <= a.length(); i++) dp[i][0] = i;
        for (int j = 0; j <= b.length(); j++) dp[0][j] = j;
        for (int i = 1; i <= a.length(); i++) {
            for (int j = 1; j <= b.length(); j++) {
                int cost = a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1;
                dp[i][j] = Math.min(
                        Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1),
                        dp[i - 1][j - 1] + cost
                );
            }
        }
        return dp[a.length()][b.length()];
    }
}
package com.smartstock.inventory.service;

import com.smartstock.inventory.entity.Product;
import com.smartstock.inventory.entity.Sale;
import com.smartstock.inventory.repository.ProductRepository;
import com.smartstock.inventory.repository.SaleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class ReorderSuggestionService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private SaleRepository saleRepository;

    private static final int LEAD_TIME_DAYS = 7; // days expected for a supplier order to arrive

    public List<Map<String, Object>> getSuggestions(String businessType, Long ownerId, String branchName) {
        List<Product> products = productRepository
                .findByBusinessTypeAndOwnerIdAndBranchName(businessType, ownerId, branchName);

        // 🔍 DEBUG - remove these prints once the issue is found
        System.out.println("DEBUG: businessType=" + businessType + ", ownerId=" + ownerId + ", branchName=" + branchName);
        System.out.println("DEBUG: products found = " + products.size());

        List<Map<String, Object>> suggestions = new ArrayList<>();

        for (Product p : products) {
            Map<String, Object> suggestion = buildSuggestionForProduct(p);
            if (suggestion == null) {
                System.out.println("DEBUG: skipped product " + p.getProductName());
            } else {
                suggestions.add(suggestion);
            }
        }

        System.out.println("DEBUG: final suggestions count = " + suggestions.size());

        // Sort by urgency: HIGH first
        suggestions.sort((a, b) -> {
            int ua = urgencyRank((String) a.get("urgency"));
            int ub = urgencyRank((String) b.get("urgency"));
            return Integer.compare(ua, ub);
        });

        return suggestions;
    }

    private Map<String, Object> buildSuggestionForProduct(Product product) {

        // 🔑 FIX: "today" is anchored to this product's most recent sale,
        // not the real calendar date — works regardless of how old demo data is.
        LocalDateTime latestSale = saleRepository.findLatestSaleDate(product.getProductId());
        if (latestSale == null) {
            System.out.println("DEBUG:   -> " + product.getProductName() + ": no sales at all (latestSale == null)");
            return null; // this product has never been sold — no sales history at all
        }
        LocalDate referenceDate = latestSale.toLocalDate();

        // --- Last 30 days sales (relative to referenceDate, not real "today") ---
        LocalDateTime last30Start = referenceDate.minusDays(30).atStartOfDay();
        LocalDateTime nowEnd = referenceDate.atTime(23, 59, 59);
        List<Sale> recentSales = saleRepository
                .findByProduct_ProductIdAndSaleDateBetween(product.getProductId(), last30Start, nowEnd);

        int totalRecentQty = recentSales.stream().mapToInt(Sale::getQuantitySold).sum();
        if (totalRecentQty == 0) {
            System.out.println("DEBUG:   -> " + product.getProductName() + ": totalRecentQty == 0 (last 30 days from " + referenceDate + ")");
            return null; // no recent sales history to base a recommendation on
        }
        double avgDailySales = totalRecentQty / 30.0;

        // --- Same 30-day window, previous period (seasonality check) ---
        LocalDateTime prevStart = referenceDate.minusDays(60).atStartOfDay();
        LocalDateTime prevEnd = referenceDate.minusDays(30).atTime(23, 59, 59);
        List<Sale> prevSales = saleRepository
                .findByProduct_ProductIdAndSaleDateBetween(product.getProductId(), prevStart, prevEnd);
        int totalPrevQty = prevSales.stream().mapToInt(Sale::getQuantitySold).sum();

        double seasonalityChangePct = 0;
        if (totalPrevQty > 0) {
            seasonalityChangePct = ((totalRecentQty - totalPrevQty) * 100.0) / totalPrevQty;
        }

        // --- Stockout projection ---
        int currentStock = product.getCurrentStock() != null ? product.getCurrentStock() : 0;
        double daysUntilStockout = avgDailySales > 0 ? currentStock / avgDailySales : 999;

        // --- Suggested reorder qty: cover lead time + buffer, adjusted for seasonality trend ---
        double seasonalityMultiplier = 1.0 + (seasonalityChangePct / 100.0);
        if (seasonalityMultiplier < 0.5) seasonalityMultiplier = 0.5; // avoid over-correction
        if (seasonalityMultiplier > 2.0) seasonalityMultiplier = 2.0;

        double neededForLeadTime = avgDailySales * LEAD_TIME_DAYS * seasonalityMultiplier;
        int suggestedQty = (int) Math.ceil(Math.max(0, neededForLeadTime - currentStock + (product.getReorderLevel() != null ? product.getReorderLevel() : 0)));

        if (suggestedQty <= 0 && daysUntilStockout > LEAD_TIME_DAYS + 3) {
            System.out.println("DEBUG:   -> " + product.getProductName() + ": stock is sufficient (suggestedQty<=0, daysUntilStockout=" + daysUntilStockout + ")");
            return null; // stock is sufficient, no reorder needed
        }

        // --- Urgency ---
        String urgency;
        if (daysUntilStockout <= LEAD_TIME_DAYS) {
            urgency = "HIGH";
        } else if (daysUntilStockout <= LEAD_TIME_DAYS + 7) {
            urgency = "MEDIUM";
        } else {
            urgency = "LOW";
        }

        LocalDate suggestedOrderByDate = referenceDate.plusDays(Math.max(0, (long) daysUntilStockout - LEAD_TIME_DAYS));

        // --- Reasoning text ---
        String reasonEnglish = buildReasonEnglish(product, avgDailySales, seasonalityChangePct, daysUntilStockout, suggestedQty);
        String reasonTamil = buildReasonTamil(product, avgDailySales, seasonalityChangePct, daysUntilStockout, suggestedQty);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("productId", product.getProductId());
        result.put("productName", product.getProductName());
        result.put("currentStock", currentStock);
        result.put("avgDailySales", Math.round(avgDailySales * 10.0) / 10.0);
        result.put("seasonalityChangePct", Math.round(seasonalityChangePct * 10.0) / 10.0);
        result.put("daysUntilStockout", Math.round(daysUntilStockout * 10.0) / 10.0);
        result.put("suggestedQty", suggestedQty);
        result.put("suggestedOrderByDate", suggestedOrderByDate.toString());
        result.put("urgency", urgency);
        result.put("reasonEnglish", reasonEnglish);
        result.put("reasonTamil", reasonTamil);

        return result;
    }

    private String buildReasonEnglish(Product p, double avgDaily, double seasonPct, double daysLeft, int qty) {
        StringBuilder sb = new StringBuilder();
        sb.append("Selling ~").append(Math.round(avgDaily * 10.0) / 10.0).append(" units/day. ");
        if (Math.abs(seasonPct) >= 10) {
            sb.append(seasonPct > 0 ? "Demand rose " : "Demand dropped ")
              .append(Math.abs(Math.round(seasonPct))).append("% vs last month. ");
        }
        sb.append("Stock will run out in ~").append(Math.round(daysLeft)).append(" days. ");
        sb.append("Order ").append(qty).append(" units now to stay covered.");
        return sb.toString();
    }

    private String buildReasonTamil(Product p, double avgDaily, double seasonPct, double daysLeft, int qty) {
        StringBuilder sb = new StringBuilder();
        sb.append("தினமும் ~").append(Math.round(avgDaily * 10.0) / 10.0).append(" units sell ஆகுது. ");
        if (Math.abs(seasonPct) >= 10) {
            sb.append(seasonPct > 0 ? "கடந்த மாதத்தை விட demand " + Math.abs(Math.round(seasonPct)) + "% அதிகரிச்சிருக்கு. "
                                     : "கடந்த மாதத்தை விட demand " + Math.abs(Math.round(seasonPct)) + "% குறைஞ்சிருக்கு. ");
        }
        sb.append("சுமார் ").append(Math.round(daysLeft)).append(" நாள்ல stock தீர்ந்துடும். ");
        sb.append(qty).append(" units இப்போ order பண்ணுங்க.");
        return sb.toString();
    }

    private int urgencyRank(String urgency) {
        if ("HIGH".equals(urgency)) return 0;
        if ("MEDIUM".equals(urgency)) return 1;
        return 2;
    }
}
package com.smartstock.inventory.service;

import com.smartstock.inventory.entity.Product;
import com.smartstock.inventory.repository.SaleRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Service
public class AnalyticsQueryService {

    private final ProductService productService;
    private final SaleRepository saleRepository;

    public AnalyticsQueryService(ProductService productService, SaleRepository saleRepository) {
        this.productService = productService;
        this.saleRepository = saleRepository;
    }

    // Builds a plain-text snapshot of the owner's current data — this gets
    // appended to the Gemini prompt so it can answer analytics questions
    // using REAL numbers instead of guessing.
    public String buildAnalyticsSummary(Long ownerId, String businessType) {
        if (ownerId == null) {
            return ""; // no owner context — skip analytics, just answer generically
        }

        StringBuilder sb = new StringBuilder();

        // ── Low stock ────────────────────────────────────────
        try {
            List<Product> lowStock = productService.getLowStockProducts(businessType, ownerId);
            sb.append("LOW STOCK PRODUCTS (current stock at or below reorder level):\n");
            if (lowStock.isEmpty()) {
                sb.append("None — all products are above their reorder level.\n");
            } else {
                for (Product p : lowStock) {
                    sb.append("- ").append(p.getProductName())
                      .append(": ").append(p.getCurrentStock()).append(" units left")
                      .append(" (reorder level: ").append(p.getReorderLevel()).append(")\n");
                }
            }
        } catch (Exception e) {
            sb.append("LOW STOCK PRODUCTS: unavailable right now.\n");
        }

        // ── Top selling products (by quantity sold, all-time) ──
        try {
        	List<Object[]> topSelling = saleRepository.findTopSellingProductsByOwnerAndBusinessType(ownerId, businessType);
            sb.append("\nTOP SELLING PRODUCTS (by units sold, all-time, highest first):\n");
            if (topSelling.isEmpty()) {
                sb.append("No sales recorded yet.\n");
            } else {
                int limit = Math.min(10, topSelling.size());
                for (int i = 0; i < limit; i++) {
                    Object[] row = topSelling.get(i);
                    String name = (String) row[0];
                    Long totalQty = ((Number) row[1]).longValue();
                    BigDecimal totalRevenue = row[2] != null ? BigDecimal.valueOf(((Number) row[2]).doubleValue()) : BigDecimal.ZERO;
                    sb.append("- ").append(name).append(": ").append(totalQty).append(" units sold, ₹")
                      .append(totalRevenue).append(" revenue\n");
                }
            }
        } catch (Exception e) {
            sb.append("\nTOP SELLING PRODUCTS: unavailable right now.\n");
        }

        sb.append("\nNOTE: This system does not track product cost price, so profit/loss per " +
                "product cannot be calculated. If asked about losses, explain this limitation honestly.\n");

        return sb.toString();
    }
}
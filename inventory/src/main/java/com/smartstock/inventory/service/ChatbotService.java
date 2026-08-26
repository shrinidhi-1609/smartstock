package com.smartstock.inventory.service;

import com.smartstock.inventory.entity.Product;
import com.smartstock.inventory.entity.Sale;
import com.smartstock.inventory.repository.ProductRepository;
import com.smartstock.inventory.repository.SaleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ChatbotService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private SaleRepository saleRepository;

    @Autowired
    private GeminiService geminiService;

    // Dashboard-ல automatic-ஆ காட்டுற general overview
    public String getDashboardSummary(String businessType, Long ownerId) {
        List<Product> products = productRepository.findByBusinessTypeAndOwnerId(businessType, ownerId);
        List<Product> lowStock = productRepository.findLowStockProducts(businessType, ownerId);
        List<Sale> sales = saleRepository.findByProduct_BusinessType(businessType);

        double totalRevenue = sales.stream()
                .mapToDouble(s -> s.getSalePrice().doubleValue() * s.getQuantitySold())
                .sum();

        String context = "Total products: " + products.size() +
                ", Low stock items: " + lowStock.size() +
                " (" + lowStock.stream().map(Product::getProductName).limit(5).collect(Collectors.joining(", ")) + ")" +
                ", Total sales transactions: " + sales.size() +
                ", Total revenue: Rs." + totalRevenue;

        return geminiService.askGemini(
                "Give a short 2-3 sentence overview of the current business status, highlighting anything that needs attention.",
                context
        );
    }

    // Page-aware question answering
    public String getAnswer(String businessType, Long ownerId, String question, String page) {
        String q = question.toLowerCase();
        String context;

        // 1. Low stock / reorder specific queries (must come before general "stock" check)
        if (q.contains("low stock") || q.contains("reorder") || q.contains("குறைவ")) {
            List<Product> lowStock = productRepository.findLowStockProducts(businessType, ownerId);
            context = lowStock.isEmpty()
                    ? "No products are currently low on stock."
                    : "Low stock products: " + lowStock.stream()
                        .map(p -> p.getProductName() + " (current: " + p.getCurrentStock() + ", reorder level: " + p.getReorderLevel() + ")")
                        .collect(Collectors.joining(", "));
        }

        // 2. General stock queries — e.g. "stock of kids wear", "how many sarees do I have"
        else if (q.contains("stock") || q.contains("quantity") || q.contains("how many")) {
            List<Product> products = productRepository.findByBusinessTypeAndOwnerId(businessType, ownerId);

            // Try matching a category name mentioned in the question
            List<Product> matched = products.stream()
                    .filter(p -> p.getCategory() != null &&
                            q.contains(p.getCategory().getCategoryName().toLowerCase()))
                    .collect(Collectors.toList());

            // If no category matched, try matching product name directly
            if (matched.isEmpty()) {
                matched = products.stream()
                        .filter(p -> q.contains(p.getProductName().toLowerCase()))
                        .collect(Collectors.toList());
            }

            if (!matched.isEmpty()) {
                context = "Stock details: " + matched.stream()
                        .map(p -> p.getProductName() + " (category: " +
                                (p.getCategory() != null ? p.getCategory().getCategoryName() : "N/A") +
                                ", current stock: " + p.getCurrentStock() +
                                ", reorder level: " + p.getReorderLevel() + ")")
                        .collect(Collectors.joining(", "));
            } else {
                // No specific product/category matched — give full stock overview
                context = "All products with stock: " + products.stream()
                        .map(p -> p.getProductName() + " (" + p.getCurrentStock() + " units, category: " +
                                (p.getCategory() != null ? p.getCategory().getCategoryName() : "N/A") + ")")
                        .collect(Collectors.joining(", "));
            }
        }

        // 3. Sales / revenue queries
        else if (q.contains("sale") || q.contains("revenue") || q.contains("sold")) {
            List<Sale> sales = saleRepository.findByProduct_BusinessType(businessType);
            double totalRevenue = sales.stream()
                    .mapToDouble(s -> s.getSalePrice().doubleValue() * s.getQuantitySold())
                    .sum();
            int totalUnits = sales.stream().mapToInt(Sale::getQuantitySold).sum();
            context = "Total sales transactions: " + sales.size() +
                    ", Total units sold: " + totalUnits +
                    ", Total revenue: Rs." + totalRevenue;
        }

        // 4. Category breakdown queries
        else if (q.contains("category")) {
            List<Product> products = productRepository.findByBusinessTypeAndOwnerId(businessType, ownerId);
            var grouped = products.stream()
                    .filter(p -> p.getCategory() != null)
                    .collect(Collectors.groupingBy(p -> p.getCategory().getCategoryName(), Collectors.counting()));
            context = "Product count by category: " + grouped;
        }

        // 5. Supplier queries
        else if (q.contains("supplier")) {
            List<Product> products = productRepository.findByBusinessTypeAndOwnerId(businessType, ownerId);
            String suppliers = products.stream()
                    .filter(p -> p.getSupplier() != null)
                    .map(p -> p.getSupplier().getSupplierName())
                    .distinct()
                    .collect(Collectors.joining(", "));
            context = "Suppliers for this business: " + suppliers;
        }

        // 6. Fallback — generic overview
        else {
            List<Product> products = productRepository.findByBusinessTypeAndOwnerId(businessType, ownerId);
            context = "Total products: " + products.size() + ". Sample items: " + products.stream()
                    .limit(10)
                    .map(p -> p.getProductName() + " (stock: " + p.getCurrentStock() + ")")
                    .collect(Collectors.joining(", "));
        }

        // Page context hint Gemini-க்கு சேர்க்கிறோம்
        String pageHint = "The user is currently viewing the '" + page + "' page of the app. ";
        return geminiService.askGemini(pageHint + question, context);
    }
}
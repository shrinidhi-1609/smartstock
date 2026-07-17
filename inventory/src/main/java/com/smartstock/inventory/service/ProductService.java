package com.smartstock.inventory.service;
import com.smartstock.inventory.entity.Product;
import com.smartstock.inventory.repository.ProductRepository;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.List;
@Service
public class ProductService {
    private final ProductRepository productRepository;
    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }
    // 🔑 UPDATED: branchName optional param add pண்ணிட்டோம், staff ku assigned branch mattum filter aagum
    public List<Product> getAllProducts(String businessType, Long ownerId, String branchName) {
        if (branchName != null && !branchName.trim().isEmpty()) {
            return productRepository.findByBusinessTypeAndOwnerIdAndBranchName(businessType, ownerId, branchName);
        }
        if (ownerId == null) {
            return productRepository.findByBusinessType(businessType);
        }
        return productRepository.findByBusinessTypeAndOwnerId(businessType, ownerId);
    }
    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));
    }
    public List<Product> getLowStockProducts(String businessType, Long ownerId) {
        return productRepository.findLowStockProducts(businessType, ownerId);
    }
    public Product createProduct(Product product) {
        return productRepository.save(product);
    }
    public Product updateProduct(Long id, Product product) {
        Product existing = getProductById(id);
        existing.setProductName(product.getProductName());
        existing.setDescription(product.getDescription());
        existing.setPrice(product.getPrice());
        existing.setCurrentStock(product.getCurrentStock());
        existing.setReorderLevel(product.getReorderLevel());
        existing.setCategory(product.getCategory());
        existing.setSupplier(product.getSupplier());
        // 🔧 FIX: these two were never being copied onto the existing entity,
        // so editing a product's expiry date (or business type) never
        // actually persisted — that's why Alerts never saw the new expiry.
        existing.setExpiryDate(product.getExpiryDate());
        existing.setBusinessType(product.getBusinessType());
        return productRepository.save(existing);
    }
    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }

    // ── 🔑 NEW: Action Chatbot support methods ──────────────────────

    // Find products by (partial) name, scoped to this owner only — used to
    // match what the owner *said* to an actual product in their inventory.
    public List<Product> searchByName(String name, Long ownerId) {
        return productRepository.findByProductNameContainingIgnoreCaseAndOwnerId(name, ownerId);
    }

    // Adds (or subtracts, if delta is negative) units to a product's current stock.
    // Used for commands like "Add 20 Coke bottles" or "Reduce rice by 5 units".
    public Product adjustStock(Long productId, int delta) {
        Product product = getProductById(productId);
        int newStock = product.getCurrentStock() + delta;
        if (newStock < 0) newStock = 0; // never let stock go negative
        product.setCurrentStock(newStock);
        return productRepository.save(product);
    }

    // Updates just the price, leaving everything else untouched.
    // Used for commands like "Update rice price to 60".
    public Product updatePrice(Long productId, BigDecimal newPrice) {
        Product product = getProductById(productId);
        product.setPrice(newPrice);
        return productRepository.save(product);
    }

    // Quick-creates a brand new product from a chat command like
    // "Add new product Maggi Noodles, price 14, stock 50".
    // Category/Supplier are left null — owner can fill those in later from the Products page.
    public Product quickAddProduct(String productName, BigDecimal price, Integer currentStock,
                                    Integer reorderLevel, String businessType, Long ownerId, String branchName) {
        Product product = new Product();
        product.setProductName(productName);
        product.setPrice(price != null ? price : BigDecimal.ZERO);
        product.setCurrentStock(currentStock != null ? currentStock : 0);
        product.setReorderLevel(reorderLevel != null ? reorderLevel : 5); // sensible default
        product.setBusinessType(businessType);
        product.setOwnerId(ownerId);
        product.setBranchName(branchName);
        return productRepository.save(product);
    }
}
package com.smartstock.inventory.controller;

import com.smartstock.inventory.entity.Product;
import com.smartstock.inventory.service.ActivityLogService;
import com.smartstock.inventory.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "http://localhost:3000")
public class ProductController {

    private final ProductService productService;

    @Autowired
    private ActivityLogService activityLogService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public List<Product> getAllProducts(
            @RequestParam String businessType,
            @RequestParam(required = false) Long ownerId,
            @RequestParam(required = false) String branchName) {
        return productService.getAllProducts(businessType, ownerId, branchName);
    }
    @GetMapping("/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getProductById(id));
    }

    @GetMapping("/low-stock")
    public List<Product> getLowStockProducts(
            @RequestParam String businessType,
            @RequestParam(required = false) Long ownerId) {
        return productService.getLowStockProducts(businessType, ownerId);
    }

    // ── CREATE ───────────────────────────────────────────────────
    @PostMapping
    public ResponseEntity<Product> createProduct(
            @RequestBody Product product,
            @RequestParam(required = false) Long staffId,
            @RequestParam(required = false) String staffName) {

        Product saved = productService.createProduct(product);

        if (product.getOwnerId() != null) {
            activityLogService.log(
                product.getOwnerId(),
                staffId != null ? staffId : product.getOwnerId(),
                staffName != null ? staffName : "Admin",
                "ADD",
                "PRODUCT",
                saved.getProductName(),
                (staffName != null ? staffName : "Admin") + " added product: " + saved.getProductName()
            );
        }

        return ResponseEntity.ok(saved);
    }

    // ── UPDATE ───────────────────────────────────────────────────
    @PutMapping("/{id}")
    public ResponseEntity<Product> updateProduct(
            @PathVariable Long id,
            @RequestBody Product product,
            @RequestParam(required = false) Long staffId,
            @RequestParam(required = false) String staffName) {

        Product updated = productService.updateProduct(id, product);

        if (updated.getOwnerId() != null) {
            activityLogService.log(
                updated.getOwnerId(),
                staffId != null ? staffId : updated.getOwnerId(),
                staffName != null ? staffName : "Admin",
                "UPDATE",
                "PRODUCT",
                updated.getProductName(),
                (staffName != null ? staffName : "Admin") + " updated product: " + updated.getProductName()
            );
        }

        return ResponseEntity.ok(updated);
    }

    // ── DELETE ───────────────────────────────────────────────────
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(
            @PathVariable Long id,
            @RequestParam(required = false) Long staffId,
            @RequestParam(required = false) String staffName) {

        // Delete panna munnadi product details eduthுkonnu
        Product product = productService.getProductById(id);

        productService.deleteProduct(id);

        if (product != null && product.getOwnerId() != null) {
            activityLogService.log(
                product.getOwnerId(),
                staffId != null ? staffId : product.getOwnerId(),
                staffName != null ? staffName : "Admin",
                "DELETE",
                "PRODUCT",
                product.getProductName(),
                (staffName != null ? staffName : "Admin") + " removed product: " + product.getProductName()
            );
        }

        return ResponseEntity.noContent().build();
    }
}
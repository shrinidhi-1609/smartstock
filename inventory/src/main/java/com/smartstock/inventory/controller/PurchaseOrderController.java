package com.smartstock.inventory.controller;

import com.smartstock.inventory.dto.PurchaseOrderDTO;
import com.smartstock.inventory.entity.Product;
import com.smartstock.inventory.entity.PurchaseOrder;
import com.smartstock.inventory.entity.Supplier;
import com.smartstock.inventory.repository.ProductRepository;
import com.smartstock.inventory.repository.SupplierRepository;
import com.smartstock.inventory.service.PurchaseOrderService;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "http://localhost:3000")
public class PurchaseOrderController {

    private final PurchaseOrderService purchaseOrderService;
    private final ProductRepository productRepository;
    private final SupplierRepository supplierRepository;

    public PurchaseOrderController(PurchaseOrderService purchaseOrderService,
                                    ProductRepository productRepository,
                                    SupplierRepository supplierRepository) {
        this.purchaseOrderService = purchaseOrderService;
        this.productRepository = productRepository;
        this.supplierRepository = supplierRepository;
    }

    @GetMapping
    public List<PurchaseOrderDTO> getAllOrders(
            @RequestParam(required = false) String businessType,
            @RequestParam(required = false) Long ownerId) {
        return purchaseOrderService.getAllOrders(businessType, ownerId)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    @GetMapping("/{id}")
    public PurchaseOrderDTO getOrderById(@PathVariable Long id) {
        PurchaseOrder order = purchaseOrderService.getAllOrders()
                .stream().filter(o -> o.getOrderId().equals(id))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Order not found: " + id));
        return toDTO(order);
    }

    @PostMapping
    public PurchaseOrderDTO createOrder(@RequestBody PurchaseOrderDTO dto) {
        PurchaseOrder order = toEntity(dto);
        PurchaseOrder saved = purchaseOrderService.createOrder(order);
        return toDTO(saved);
    }

    @PutMapping("/{id}")
    public PurchaseOrderDTO updateOrder(@PathVariable Long id, @RequestBody PurchaseOrderDTO dto) {
        PurchaseOrder order = toEntity(dto);
        PurchaseOrder updated = purchaseOrderService.updateOrder(id, order);
        return toDTO(updated);
    }

    @PutMapping("/{id}/status")
    public PurchaseOrderDTO updateStatus(@PathVariable Long id, @RequestBody StatusUpdateRequest body) {
        PurchaseOrder updated = purchaseOrderService.updateStatus(id, body.getStatus());
        return toDTO(updated);
    }

    @DeleteMapping("/{id}")
    public void deleteOrder(@PathVariable Long id) {
        purchaseOrderService.deleteOrder(id);
    }

    // ---- Mapping helpers ----

    private PurchaseOrderDTO toDTO(PurchaseOrder order) {
        PurchaseOrderDTO dto = new PurchaseOrderDTO();
        dto.setOrderId(order.getOrderId());
        if (order.getProduct() != null) {
            dto.setProductId(order.getProduct().getProductId());
            dto.setProductName(order.getProduct().getProductName());
            dto.setCategory(order.getProduct().getCategory() != null
                    ? order.getProduct().getCategory().getCategoryName() : "-");
        }
        if (order.getSupplier() != null) {
            dto.setSupplierId(order.getSupplier().getSupplierId());
            dto.setSupplierName(order.getSupplier().getSupplierName());
        }
        dto.setQuantityOrdered(order.getQuantityOrdered());
        dto.setTotalCost(order.getTotalCost());
        if (order.getQuantityOrdered() != null && order.getQuantityOrdered() > 0
                && order.getTotalCost() != null) {
            dto.setUnitPrice(order.getTotalCost()
                    .divide(BigDecimal.valueOf(order.getQuantityOrdered()), 2, RoundingMode.HALF_UP));
        }
        dto.setOrderDate(order.getOrderDate());
        dto.setExpectedDelivery(order.getExpectedDelivery());
        dto.setStatus(order.getStatus());
        return dto;
    }

    private PurchaseOrder toEntity(PurchaseOrderDTO dto) {
        PurchaseOrder order = new PurchaseOrder();

        Product product = productRepository.findById(dto.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found: " + dto.getProductId()));
        order.setProduct(product);

        Supplier supplier = supplierRepository.findById(dto.getSupplierId())
                .orElseThrow(() -> new RuntimeException("Supplier not found: " + dto.getSupplierId()));
        order.setSupplier(supplier);

        order.setQuantityOrdered(dto.getQuantityOrdered());

        BigDecimal unitPrice = dto.getUnitPrice() != null ? dto.getUnitPrice() : BigDecimal.ZERO;
        BigDecimal total = unitPrice.multiply(BigDecimal.valueOf(dto.getQuantityOrdered()));
        order.setTotalCost(total);

        order.setExpectedDelivery(dto.getExpectedDelivery());
        order.setStatus(dto.getStatus() != null ? dto.getStatus() : "PENDING");
        return order;
    }

    public static class StatusUpdateRequest {
        private String status;
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }
}
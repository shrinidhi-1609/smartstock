package com.smartstock.inventory.service;
import com.smartstock.inventory.entity.PurchaseOrder;
import com.smartstock.inventory.repository.PurchaseOrderRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
@Service
public class PurchaseOrderService {
    private final PurchaseOrderRepository purchaseOrderRepository;
    public PurchaseOrderService(
            PurchaseOrderRepository purchaseOrderRepository) {
        this.purchaseOrderRepository = purchaseOrderRepository;
    }
    public List<PurchaseOrder> getAllOrders() {
        return purchaseOrderRepository.findAll();
    }
    public List<PurchaseOrder> getAllOrders(String businessType, Long ownerId) {
        if (businessType == null || businessType.isBlank()) {
            return purchaseOrderRepository.findAll();
        }
        if (ownerId == null) {
            return purchaseOrderRepository.findByProduct_BusinessType(businessType);
        }
        return purchaseOrderRepository.findByProduct_BusinessTypeAndProduct_OwnerId(businessType, ownerId);
    }
    public PurchaseOrder createOrder(PurchaseOrder order) {
        order.setOrderDate(LocalDateTime.now());
        if (order.getStatus() == null) {
            order.setStatus("PENDING");
        }
        return purchaseOrderRepository.save(order);
    }
    public PurchaseOrder updateOrder(Long id, PurchaseOrder order) {
        order.setOrderId(id);
        return purchaseOrderRepository.save(order);
    }
    public void deleteOrder(Long id) {
        purchaseOrderRepository.deleteById(id);
    }
    public PurchaseOrder updateStatus(Long id, String status) {
        PurchaseOrder order = purchaseOrderRepository
            .findById(id)
            .orElseThrow(() ->
                new RuntimeException("Order not found: " + id));
        order.setStatus(status);
        return purchaseOrderRepository.save(order);
    }
}
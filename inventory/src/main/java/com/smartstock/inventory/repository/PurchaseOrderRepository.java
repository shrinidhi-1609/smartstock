package com.smartstock.inventory.repository;
import com.smartstock.inventory.entity.PurchaseOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
@Repository
public interface PurchaseOrderRepository 
    extends JpaRepository<PurchaseOrder, Long> {
    
    List<PurchaseOrder> findByStatus(String status);
    
    List<PurchaseOrder> findByProductProductId(Long productId);

    List<PurchaseOrder> findByProduct_BusinessType(String businessType);

    List<PurchaseOrder> findByProduct_BusinessTypeAndProduct_OwnerId(String businessType, Long ownerId);
}
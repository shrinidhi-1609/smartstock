package com.smartstock.inventory.repository;
import com.smartstock.inventory.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByBusinessType(String businessType);
    List<Product> findByBusinessTypeAndOwnerId(String businessType, Long ownerId);
    // 🔑 NEW: staff ku assigned branch mattum filter pண்ண
    List<Product> findByBusinessTypeAndOwnerIdAndBranchName(String businessType, Long ownerId, String branchName);
    @Query("SELECT p FROM Product p WHERE p.businessType = :businessType " +
           "AND p.ownerId = :ownerId AND p.currentStock <= p.reorderLevel")
    List<Product> findLowStockProducts(@Param("businessType") String businessType,
                                        @Param("ownerId") Long ownerId);

    // 🔑 NEW: Action Chatbot ku — spoken product name-ai DB-la irukura
    // products-oda match pண்ண. Owner scoped ah irukkanum, multi-tenancy break aagakoodathu.
    List<Product> findByProductNameContainingIgnoreCaseAndOwnerId(String productName, Long ownerId);
}
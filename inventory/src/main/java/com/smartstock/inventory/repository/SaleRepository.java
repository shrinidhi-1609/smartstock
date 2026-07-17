package com.smartstock.inventory.repository;
import com.smartstock.inventory.entity.Sale;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;
@Repository
public interface SaleRepository extends JpaRepository<Sale, Long> {
    List<Sale> findByProduct_BusinessType(String businessType);
    // 🔑 NEW: ForecastService.forecastProduct() ku venum —
    // Sale entity la productId nேரடியா illai (Product vazhiyaa nested),
    // athanaale "Product_ProductId" nu navigate pண்ணனum. Athே maadhiri
    // field peru "saleDate" (LocalDateTime), "date" illai.
    List<Sale> findByProduct_ProductIdAndSaleDateBetween(
        Long productId, LocalDateTime startDate, LocalDateTime endDate
    );

    // 🔑 NEW: Analytics Chatbot ku — owner oda products mattum, product name-ai
    // group pண்ணி total quantity sold + total revenue calculate pண்ணும்.
    // Result: each row = [productName (String), totalQuantitySold (Long), totalRevenue (Double)]
    @Query("SELECT s.product.productName, SUM(s.quantitySold), SUM(s.quantitySold * s.salePrice) " +
           "FROM Sale s WHERE s.product.ownerId = :ownerId " +
           "GROUP BY s.product.productName " +
           "ORDER BY SUM(s.quantitySold) DESC")
    List<Object[]> findTopSellingProductsByOwner(@Param("ownerId") Long ownerId);
}
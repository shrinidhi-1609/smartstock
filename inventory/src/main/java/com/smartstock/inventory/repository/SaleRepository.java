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

    List<Sale> findByProduct_ProductIdAndSaleDateBetween(
            Long productId, LocalDateTime start, LocalDateTime end);

    List<Sale> findByProduct_BusinessType(String businessType);

    // 🔑 latest sale date for a product — used as the "reference today"
    // for reorder suggestions, so it works regardless of how old demo data is.
    @Query("SELECT MAX(s.saleDate) FROM Sale s WHERE s.product.productId = :productId")
    LocalDateTime findLatestSaleDate(@Param("productId") Long productId);

    // 🔑 latest sale date across an owner's products IN A SPECIFIC BUSINESS TYPE —
    // used as the "reference today" for report generation, so "this month"/
    // "last week" work correctly even when demo data is months in the past.
    // 🔧 FIX: added businessType filter — previously this ignored business
    // type entirely, so a pharmacy report's "today" could be anchored to a
    // supermarket sale date from the same owner.
    @Query("SELECT MAX(s.saleDate) FROM Sale s " +
           "WHERE s.product.ownerId = :ownerId AND s.product.businessType = :businessType")
    LocalDateTime findLatestSaleDateForOwner(
            @Param("ownerId") Long ownerId,
            @Param("businessType") String businessType);

    // 🔑 top-selling products for an owner/business type, by total quantity sold (all-time).
    // Each row: [0] = product name, [1] = total quantity sold, [2] = total revenue.
    @Query("SELECT s.product.productName, SUM(s.quantitySold), SUM(s.quantitySold * s.product.price) " +
           "FROM Sale s " +
           "WHERE s.product.ownerId = :ownerId AND s.product.businessType = :businessType " +
           "GROUP BY s.product.productName " +
           "ORDER BY SUM(s.quantitySold) DESC")
    List<Object[]> findTopSellingProductsByOwnerAndBusinessType(
            @Param("ownerId") Long ownerId, @Param("businessType") String businessType);

    // 🔑 all sales for an owner WITHIN A SPECIFIC BUSINESS TYPE and date range —
    // used by ReportGenerationService.
    // 🔧 FIX: added businessType filter — this was the root cause of reports
    // always showing supermarket data regardless of which business the
    // report was generated for. Previously this only filtered by ownerId,
    // so it pulled sales across ALL of that owner's businesses.
    @Query("SELECT s FROM Sale s " +
           "WHERE s.product.ownerId = :ownerId " +
           "AND s.product.businessType = :businessType " +
           "AND s.saleDate BETWEEN :startDate AND :endDate " +
           "ORDER BY s.saleDate ASC")
    List<Sale> findSalesForReport(
            @Param("ownerId") Long ownerId,
            @Param("businessType") String businessType,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate);
}
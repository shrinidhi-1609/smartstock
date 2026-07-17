package com.smartstock.inventory.repository;

import com.smartstock.inventory.entity.ForecastData;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ForecastDataRepository extends JpaRepository<ForecastData, Long> {
    List<ForecastData> findByProductProductId(Long productId);
}
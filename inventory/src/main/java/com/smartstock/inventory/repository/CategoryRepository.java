package com.smartstock.inventory.repository;

import com.smartstock.inventory.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {
    List<Category> findByBusinessType(String businessType);

    // 🔑 Bulk upload ku venum — category name vechi match pண்ண
    Optional<Category> findByCategoryNameIgnoreCase(String categoryName);
    
}
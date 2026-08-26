package com.smartstock.inventory.controller;

import com.smartstock.inventory.service.CategoryInsightService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/insights")
@CrossOrigin(origins = "*")
public class CategoryInsightController {

    @Autowired
    private CategoryInsightService categoryInsightService;

    @GetMapping("/category")
    public Map<String, Object> getCategoryInsights(
            @RequestParam String businessType,
            @RequestParam Long ownerId,
            @RequestParam Long categoryId) {
        return categoryInsightService.getInsights(businessType, ownerId, categoryId);
    }
}
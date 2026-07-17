package com.smartstock.inventory.controller;

import com.smartstock.inventory.service.ForecastService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/forecast")
@CrossOrigin(origins = "http://localhost:3000")
public class ForecastController {

    @Autowired
    private ForecastService forecastService;

    @GetMapping("/product/{productId}")
    public ResponseEntity<Map<String, Object>> forecastProduct(
            @PathVariable Long productId,
            @RequestParam(defaultValue = "3") int window) {
        Map<String, Object> result = forecastService.forecastProduct(productId, window);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/all")
    public ResponseEntity<List<Map<String, Object>>> forecastAll(
            @RequestParam String businessType,
            @RequestParam(defaultValue = "3") int window) {
        List<Map<String, Object>> results = forecastService.forecastAllProducts(window, businessType);
        return ResponseEntity.ok(results);
    }
}
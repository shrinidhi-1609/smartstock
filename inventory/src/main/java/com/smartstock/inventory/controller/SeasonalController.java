package com.smartstock.inventory.controller;

import com.smartstock.inventory.service.SeasonalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/seasonal")
@CrossOrigin(origins = "*")
public class SeasonalController {

    @Autowired
    private SeasonalService seasonalService;

    @PostMapping("/festival")
    public Map<String, String> festival(@RequestBody Map<String, Object> request) {
        String businessType = (String) request.get("businessType");
        Long ownerId = Long.valueOf(request.get("ownerId").toString());
        String answer = seasonalService.getFestivalRecommendation(businessType, ownerId);
        return Map.of("answer", answer);
    }

    @PostMapping("/scenario")
    public Map<String, String> scenario(@RequestBody Map<String, Object> request) {
        String businessType = (String) request.get("businessType");
        Long ownerId = Long.valueOf(request.get("ownerId").toString());
        String scenario = (String) request.get("scenario");
        String answer = seasonalService.getScenarioRecommendation(businessType, ownerId, scenario);
        return Map.of("answer", answer);
    }
}
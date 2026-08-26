package com.smartstock.inventory.controller;

import com.smartstock.inventory.service.ReorderSuggestionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reorder")
@CrossOrigin(origins = "*")
public class ReorderController {

    @Autowired
    private ReorderSuggestionService reorderSuggestionService;

    @GetMapping("/suggestions")
    public List<Map<String, Object>> getSuggestions(
            @RequestParam String businessType,
            @RequestParam Long ownerId,
            @RequestParam String branchName) {
        return reorderSuggestionService.getSuggestions(businessType, ownerId, branchName);
    }
}
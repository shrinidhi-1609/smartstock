package com.smartstock.inventory.controller;

import com.smartstock.inventory.service.ChatbotService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/chatbot")
@CrossOrigin(origins = "*")
public class ChatbotController {

    @Autowired
    private ChatbotService chatbotService;

    @PostMapping("/ask")
    public Map<String, String> ask(@RequestBody Map<String, Object> request) {
        String businessType = (String) request.get("businessType");
        String question = (String) request.get("question");
        String page = request.get("page") != null ? (String) request.get("page") : "general";
        Long ownerId = request.get("ownerId") != null
                ? Long.valueOf(request.get("ownerId").toString())
                : null;

        String answer = chatbotService.getAnswer(businessType, ownerId, question, page);
        return Map.of("answer", answer);
    }

    @PostMapping("/summary")
    public Map<String, String> summary(@RequestBody Map<String, Object> request) {
        String businessType = (String) request.get("businessType");
        Long ownerId = request.get("ownerId") != null
                ? Long.valueOf(request.get("ownerId").toString())
                : null;

        String answer = chatbotService.getDashboardSummary(businessType, ownerId);
        return Map.of("answer", answer);
    }
}
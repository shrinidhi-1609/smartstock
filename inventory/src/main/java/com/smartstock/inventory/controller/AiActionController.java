package com.smartstock.inventory.controller;

import com.smartstock.inventory.dto.ParsedActionDTO;
import com.smartstock.inventory.service.AiActionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai/action")
@CrossOrigin(origins = "*") // tighten this in production
public class AiActionController {

    @Autowired
    private AiActionService aiActionService;

    /**
     * Step 1: parse the owner's message into a structured, confirmable action.
     * Request: { "message": "add 20 coke bottles", "ownerId": 3, "businessType": "kirana", "branchName": "Main" }
     * Response: ParsedActionDTO (frontend shows confirmationMessage with Confirm/Cancel)
     */
    @PostMapping("/parse")
    public ParsedActionDTO parse(@RequestBody Map<String, Object> body) {
        String message = (String) body.getOrDefault("message", "");
        Long ownerId = body.get("ownerId") != null ? Long.valueOf(body.get("ownerId").toString()) : null;
        String businessType = (String) body.get("businessType");
        String branchName = (String) body.get("branchName");
        return aiActionService.parseCommand(message, ownerId, businessType, branchName);
    }

    /**
     * Step 2: execute an action the owner has confirmed.
     * Request body: the same ParsedActionDTO returned from /parse.
     * Response: { "reply": "✅ Added 20 units to Coke. New stock: 45" }
     */
    @PostMapping("/execute")
    public Map<String, String> execute(@RequestBody ParsedActionDTO dto) {
        String result = aiActionService.executeAction(dto);
        return Map.of("reply", result);
    }
}
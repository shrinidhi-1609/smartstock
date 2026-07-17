package com.smartstock.inventory.controller;
import com.smartstock.inventory.service.AiAssistantService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "*")
public class AiAssistantController {
    @Autowired
    private AiAssistantService aiAssistantService;

    @PostMapping("/chat")
    public Map<String, String> chat(@RequestBody Map<String, Object> body) {
        String userMessage = (String) body.getOrDefault("message", "");
        Long ownerId = body.get("ownerId") != null ? Long.valueOf(body.get("ownerId").toString()) : null;
        String businessType = (String) body.get("businessType");
        String language = (String) body.getOrDefault("language", "en-IN");
        String reply = aiAssistantService.getGuidance(userMessage, ownerId, businessType, language);
        return Map.of("reply", reply);
    }
}
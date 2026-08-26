package com.smartstock.inventory.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class GeminiService {

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    @Value("${gemini.api.url:https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent}")
    private String geminiApiUrl;

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public GeminiService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
        this.objectMapper = new ObjectMapper();
    }

    // ==================== EXISTING METHOD - Keep as is ====================
    // (Your existing Gemini content generation method, if any)

    // ==================== NEW METHOD - Report Intent Detection ====================

    /**
     * Detect report intent from natural language query using Gemini AI
     * Returns JSON with format, timeframe, reportType, confidence
     * 
     * Example:
     *   Input: "என்ன விற்றேன் கடைசி மாசம் PDF-ல?"
     *   Output: {"format": "pdf", "timeframe": "month", "reportType": "sales", "confidence": "high"}
     */
    public String detectReportIntent(String userQuery) {
        String prompt = String.format("""
            You are an intent parser for a store inventory report system.
            Analyze the user's request and return ONLY a valid JSON object, no markdown, no explanation.

            User request: "%s"

            Return JSON in this exact structure:
            {
              "format": "pdf" or "chart",
              "timeframe": "week" or "month" or "3months" or "6months",
              "reportType": "sales" or "inventory" or "forecast",
              "confidence": "high" or "low"
            }

            Rules:
            - format: choose "pdf" if user wants a downloadable/printable document (keywords: report, download, pdf, print, share, send, PDF). 
              Choose "chart" if user wants to see/view trends/graphs visually (keywords: chart, graph, show, view, trend, visualize).
              Default to "chart" if unclear.
            - timeframe: infer from phrases like "last week", "this month", "past 3 months", "6 months", "quarter" (=3months), "half year" (=6months).
              Default to "month" if not mentioned.
            - reportType: infer from context — sales figures/revenue => "sales", stock/products/inventory/low stock => "inventory", 
              predictions/demand/forecast => "forecast". Default to "sales".
            - confidence: "low" if the request is vague or ambiguous, "high" if clear.

            Return ONLY the JSON object with no extra text.
            """, userQuery);

        try {
            String rawResponse = callGeminiApi(prompt);
            return cleanJsonResponse(rawResponse);
        } catch (Exception e) {
            System.err.println("Gemini API call failed: " + e.getMessage());
            return null; // Signal caller to use fallback
        }
    }

    /**
     * Call Gemini API with the given prompt
     * Returns raw response text
     */
    private String callGeminiApi(String prompt) {
        try {
            String url = geminiApiUrl + "?key=" + geminiApiKey;

            // Build request body
            String requestBody = buildGeminiRequest(prompt);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<String> entity = new HttpEntity<>(requestBody, headers);

            // Call Gemini API
            String response = restTemplate.postForObject(url, entity, String.class);

            // Extract text from response
            return extractTextFromGeminiResponse(response);
        } catch (Exception e) {
            System.err.println("Gemini API error: " + e.getMessage());
            e.printStackTrace();
            return null;
        }
    }

    /**
     * Build Gemini API request JSON
     */
    private String buildGeminiRequest(String prompt) {
        return String.format("""
            {
              "contents": [
                {
                  "parts": [
                    {
                      "text": "%s"
                    }
                  ]
                }
              ],
              "generationConfig": {
                "temperature": 0.2,
                "topP": 0.8,
                "topK": 40,
                "maxOutputTokens": 200
              }
            }
            """, escapeJson(prompt));
    }

    /**
     * Extract text content from Gemini API response
     */
    private String extractTextFromGeminiResponse(String response) {
        try {
            JsonNode root = objectMapper.readTree(response);
            JsonNode candidates = root.get("candidates");
            
            if (candidates != null && candidates.isArray() && candidates.size() > 0) {
                JsonNode content = candidates.get(0).get("content");
                if (content != null) {
                    JsonNode parts = content.get("parts");
                    if (parts != null && parts.isArray() && parts.size() > 0) {
                        return parts.get(0).get("text").asText();
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("Failed to parse Gemini response: " + e.getMessage());
        }
        return null;
    }

    /**
     * Clean JSON response - remove markdown code fences if present
     */
    private String cleanJsonResponse(String raw) {
        if (raw == null) return null;
        
        return raw.replaceAll("```json", "")
                  .replaceAll("```", "")
                  .replaceAll("```", "")
                  .trim();
    }

    /**
     * Escape special characters in JSON strings
     */
    private String escapeJson(String text) {
        return text.replace("\\", "\\\\")
                   .replace("\"", "\\\"")
                   .replace("\n", "\\n")
                   .replace("\r", "\\r")
                   .replace("\t", "\\t");
    }

    // ==================== EXISTING CONTENT GENERATION (Keep your existing method) ====================
    // If you have an existing generateContent or similar method, keep it here unchanged
    // Example:
    /*
    public String generateContent(String prompt) {
        // Your existing implementation
        return callGeminiApi(prompt);
    }
    */
}
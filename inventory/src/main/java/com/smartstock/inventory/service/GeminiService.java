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

    // ==================== Report Intent Detection ====================

    /**
     * Detect report intent from natural language query using Gemini AI
     * Returns JSON with format, timeframe, reportType, confidence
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
            String rawResponse = callGeminiApi(prompt, 200);
            return cleanJsonResponse(rawResponse);
        } catch (Exception e) {
            System.err.println("Gemini API call failed: " + e.getMessage());
            return null; // Signal caller to use fallback
        }
    }

    // ==================== General-purpose Gemini calls ====================

    /**
     * General-purpose Gemini call with extra user/business context appended
     * to the prompt before sending. Falls back to detectReportIntent()
     * (keyword-based) if the API call fails.
     */
    public String askGemini(String prompt, String userContext) {
        try {
            String fullPrompt = prompt;
            if (userContext != null && !userContext.isBlank()) {
                fullPrompt = prompt + "\n\nContext:\n" + userContext;
            }
            String response = callGeminiApi(fullPrompt, 200);
            if (response == null) {
                return detectReportIntent(prompt);
            }
            return response;
        } catch (Exception e) {
            System.err.println("askGemini failed: " + e.getMessage());
            return detectReportIntent(prompt);
        }
    }

    /**
     * Raw call to Gemini - no context wrapping, no JSON cleanup.
     * Default token budget (200) — fine for short responses.
     */
    public String askGeminiRaw(String prompt) {
        return askGeminiRaw(prompt, 200);
    }

    /**
     * Raw call to Gemini with a custom maxOutputTokens budget.
     * 🔑 FIX: CategoryInsightService needs a much bigger JSON response
     * (per-product reasons + clearance + festival, English AND Tamil) than
     * the old hardcoded 200-token limit allowed — Gemini was getting cut off
     * mid-string (finish_reason=MAX_TOKENS), causing JsonEOFException on parse.
     * Callers that need more room now pass their own budget.
     */
    public String askGeminiRaw(String prompt, int maxOutputTokens) {
        try {
            return callGeminiApi(prompt, maxOutputTokens);
        } catch (Exception e) {
            System.err.println("askGeminiRaw failed: " + e.getMessage());
            return null;
        }
    }

    /**
     * Call Gemini API with the given prompt and token budget.
     * Returns raw response text.
     */
    private String callGeminiApi(String prompt, int maxOutputTokens) {
        try {
            String url = geminiApiUrl + "?key=" + geminiApiKey;

            String requestBody = buildGeminiRequest(prompt, maxOutputTokens);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<String> entity = new HttpEntity<>(requestBody, headers);

            String response = restTemplate.postForObject(url, entity, String.class);

            return extractTextFromGeminiResponse(response);
        } catch (Exception e) {
            System.err.println("Gemini API error: " + e.getMessage());
            e.printStackTrace();
            return null;
        }
    }

    /**
     * Build Gemini API request JSON with a configurable token budget.
     */
    private String buildGeminiRequest(String prompt, int maxOutputTokens) {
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
                "maxOutputTokens": %d
              }
            }
            """, escapeJson(prompt), maxOutputTokens);
    }

    /**
     * Extract text content from Gemini API response.
     * Also logs finishReason so truncation is visible in logs going forward.
     */
    private String extractTextFromGeminiResponse(String response) {
        try {
            JsonNode root = objectMapper.readTree(response);
            JsonNode candidates = root.get("candidates");

            if (candidates != null && candidates.isArray() && candidates.size() > 0) {
                JsonNode candidate = candidates.get(0);

                JsonNode finishReason = candidate.get("finishReason");
                if (finishReason != null && "MAX_TOKENS".equals(finishReason.asText())) {
                    System.err.println("⚠️ Gemini response truncated (MAX_TOKENS) — increase maxOutputTokens for this call.");
                }

                JsonNode content = candidate.get("content");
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
}
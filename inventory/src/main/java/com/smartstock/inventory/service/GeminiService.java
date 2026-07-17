package com.smartstock.inventory.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
public class GeminiService {

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.api.url}")
    private String apiUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    @SuppressWarnings("unchecked")
    public String askGemini(String question, String context) {
        String prompt = "You are SmartStock's inventory assistant. Follow these rules strictly:\n" +
                "1. LANGUAGE: Detect the exact language and script of the user's question — it could be Tamil, English, Malayalam, Kannada, Hindi, Tanglish (Tamil-English mix), or any other Indian or global language. Reply in EXACTLY that same language and script. If it's a mixed language like Tanglish, reply in the same natural mixed style. Never switch to a different language than what the user used.\n" +
                "2. ACCURACY: Use ONLY the exact numbers and facts given in the data below. Do not guess, estimate, or invent any numbers. If the data doesn't contain the answer, say so honestly instead of guessing.\n" +
                "3. STYLE: Keep the answer short (2-3 sentences), clear, and conversational — like a helpful colleague speaking naturally, not a formal report. Do NOT use markdown formatting like ** or # or backticks — plain text only.\n\n" +
                "Data available: " + context + "\n\n" +
                "User's question: " + question;

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(Map.of("text", prompt)))
                ),
                "generationConfig", Map.of(
                        "temperature", 0.2,
                        "maxOutputTokens", 800
                )
        );

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        String url = apiUrl + "?key=" + apiKey;

        try {
        	Map<String, Object> response;
        	try {
        	    response = restTemplate.postForObject(url, entity, Map.class);
        	} catch (Exception primaryError) {
        	    // Primary model busy-ஆ இருந்தா, fallback model try பண்ணுறோம்
        	    String fallbackUrl = "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=" + apiKey;
        	    response = restTemplate.postForObject(fallbackUrl, entity, Map.class);
        	}
            List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
            Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
            List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
            String rawText = (String) parts.get(0).get("text");

            // Markdown symbols (**, *, #, `) remove பண்றது
            String cleanText = rawText.replaceAll("\\*\\*", "")
                    .replaceAll("\\*", "")
                    .replaceAll("#", "")
                    .replaceAll("`", "")
                    .trim();

            return cleanText;
        } catch (Exception e) {
            e.printStackTrace();
            return "Sorry, I couldn't process that right now. Please try again.";
        }
    }
}
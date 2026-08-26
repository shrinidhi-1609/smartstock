package com.smartstock.inventory.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.List;

/**
 * 🔑 NEW: Bulk-upload la user எந்த column order/name kொடுத்தாலும் (CSV/Excel),
 * andha header row-a Gemini ku anுப்பி, namma expected product schema-ku
 * ovvொரு column எது match aagுthு nu figure pண்ணுrom.
 *
 * Returns a List<String> — same length as the header row — where each entry
 * is one of the target field names below, or "ignore" if that column doesn't
 * map to anything we care about.
 */
@Service
public class GeminiColumnMapperService {

    @Value("${gemini.api.key}")
    private String apiKey;

    private static final String GEMINI_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent";

    // Namma Product entity ku theva iருக்கிற fields
    private static final List<String> TARGET_FIELDS = List.of(
            "productName", "description", "price", "currentStock",
            "reorderLevel", "businessType", "categoryName", "supplierName", "branchName"
    );

    /**
     * @param headers the raw header row from the uploaded file, in whatever order/naming the user used
     * @return a list the same length as headers; headers.get(i) maps to result.get(i)
     */
    public List<String> mapColumns(String[] headers) {
        try {
            String headerCsv = String.join(", ", headers);
            String prompt = buildPrompt(headerCsv, headers.length);

            RestTemplate restTemplate = new RestTemplate();

            String requestBody = "{"
                    + "\"contents\":[{\"parts\":[{\"text\":" + toJsonString(prompt) + "}]}],"
                    + "\"generationConfig\":{\"temperature\":0,\"responseMimeType\":\"application/json\"}"
                    + "}";

            HttpHeaders httpHeaders = new HttpHeaders();
            httpHeaders.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<String> entity = new HttpEntity<>(requestBody, httpHeaders);

            String url = GEMINI_URL + "?key=" + apiKey;
            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);

            return parseGeminiResponse(response.getBody(), headers.length);

        } catch (Exception e) {
            System.err.println("Gemini column mapping failed, falling back to fixed order: " + e.getMessage());
            return null; // caller falls back to the old fixed-column-order behaviour
        }
    }

    private String buildPrompt(String headerCsv, int columnCount) {
        return "You are mapping spreadsheet columns to a fixed product schema for an inventory system.\n\n"
                + "The uploaded file has these column headers, in order:\n" + headerCsv + "\n\n"
                + "Map EACH header (there are " + columnCount + " of them, in the same order) to exactly ONE of these target field names:\n"
                + "- productName (name of the product)\n"
                + "- description (product description/details)\n"
                + "- price (selling price / MRP / cost, numeric)\n"
                + "- currentStock (quantity in stock, numeric)\n"
                + "- reorderLevel (minimum stock threshold, numeric)\n"
                + "- businessType (e.g. supermarket, pharmacy, restaurant, etc.)\n"
                + "- categoryName (product category)\n"
                + "- supplierName (vendor/supplier name)\n"
                + "- branchName (store/branch name)\n"
                + "- ignore (if the column doesn't match any of the above, e.g. an ID or unrelated column)\n\n"
                + "Respond with ONLY a JSON array of exactly " + columnCount + " strings (no explanation, no markdown), "
                + "where element i is the target field for header i. Example: "
                + "[\"productName\",\"price\",\"currentStock\",\"ignore\"]";
    }

    private List<String> parseGeminiResponse(String responseBody, int expectedLength) throws Exception {
        ObjectMapper mapper = new ObjectMapper();
        JsonNode root = mapper.readTree(responseBody);

        String text = root.path("candidates").get(0)
                .path("content").path("parts").get(0)
                .path("text").asText();

        // Gemini can sometimes wrap in ```json fences even with responseMimeType set — strip defensively
        text = text.replace("```json", "").replace("```", "").trim();

        JsonNode arrayNode = mapper.readTree(text);
        List<String> result = new ArrayList<>();
        for (JsonNode node : arrayNode) {
            String val = node.asText().trim();
            result.add(TARGET_FIELDS.contains(val) ? val : "ignore");
        }

        // Safety: length mismatch na fallback pண்ணிடலாம்
        if (result.size() != expectedLength) {
            System.err.println("Gemini mapping length mismatch (" + result.size() + " vs " + expectedLength + "), falling back");
            return null;
        }

        return result;
    }

    private String toJsonString(String s) {
        ObjectMapper mapper = new ObjectMapper();
        try {
            return mapper.writeValueAsString(s);
        } catch (Exception e) {
            return "\"" + s.replace("\"", "\\\"") + "\"";
        }
    }
}
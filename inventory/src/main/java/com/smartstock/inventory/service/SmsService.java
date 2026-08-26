package com.smartstock.inventory.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Service
public class SmsService {

    @Value("${fast2sms.api.key}")
    private String apiKey;

    public boolean sendOtp(String phoneNumber, String otp) {
        RestTemplate restTemplate = new RestTemplate();
        String message = "Your OTP for SmartStock login is " + otp;

        String url = "https://www.fast2sms.com/dev/bulkV2"
                + "?authorization=" + apiKey
                + "&route=q"
                + "&message=" + URLEncoder.encode(message, StandardCharsets.UTF_8)
                + "&flash=0"
                + "&numbers=" + phoneNumber;

        HttpHeaders headers = new HttpHeaders();
        headers.set("cache-control", "no-cache");

        HttpEntity<String> entity = new HttpEntity<>(headers);

        try {
            ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.GET, entity, String.class);
            System.out.println("Fast2SMS response: " + response.getBody());
            return response.getStatusCode().is2xxSuccessful();
        } catch (Exception e) {
            System.err.println("Fast2SMS error: " + e.getMessage());
            return false;
        }
    }
}
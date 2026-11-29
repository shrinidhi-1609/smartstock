package com.smartstock.inventory.service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;

@Service
public class EmailService {

    private static final String BREVO_URL = "https://api.brevo.com/v3/smtp/email";

    @Autowired
    private RestTemplate restTemplate;

    @Value("${BREVO_API_KEY:}")
    private String apiKey;

    @Value("${BREVO_SENDER_EMAIL:inventorysmartstock@gmail.com}")
    private String senderEmail;

    @Value("${BREVO_SENDER_NAME:SmartStock}")
    private String senderName;

    // Sends one plain-text email through Brevo's HTTPS API
    // (Railway Trial/Hobby plans block SMTP, so JavaMailSender cannot be used).
    private void send(String toEmail, String subject, String text) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("BREVO_API_KEY is not configured");
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("api-key", apiKey);
        headers.set("accept", "application/json");

        Map<String, Object> body = new HashMap<>();
        body.put("sender", Map.of("name", senderName, "email", senderEmail));
        body.put("to", List.of(Map.of("email", toEmail)));
        body.put("subject", subject);
        body.put("textContent", text);

        try {
            restTemplate.postForEntity(BREVO_URL, new HttpEntity<>(body, headers), String.class);
        } catch (HttpStatusCodeException e) {
            throw new RuntimeException(
                    "Brevo email failed: " + e.getStatusCode() + " " + e.getResponseBodyAsString(), e);
        }
    }

    public void sendOtp(String email, String otp) {
        send(email,
                "SmartStock OTP Verification",
                "Your OTP is : " + otp +
                "\n\nDo not share this OTP with anyone.");
    }

    // Forgot-password OTP — user's own email ku
    public void sendPasswordResetOtp(String toEmail, String fullName, String otp) {
        send(toEmail,
                "SmartStock — Password Reset OTP",
                "Hello " + (fullName != null ? fullName : "") + ",\n\n" +
                "We received a request to reset your SmartStock password.\n" +
                "Your OTP is: " + otp + "\n\n" +
                "This OTP is valid for a short time. If you did not request this, " +
                "please ignore this email or contact support.\n\n" +
                "Do not share this OTP with anyone.\n\n" +
                "— SmartStock Team");
    }

    // Notify "one level up" person (owner/master-admin) that
    // a password reset was requested.
    public void sendPasswordResetNotification(String toEmail, String requesterName,
                                              String requesterEmail, String requesterRole) {
        send(toEmail,
                "SmartStock — Password Reset Alert",
                "Hello,\n\n" +
                "This is a notification that a password reset was requested for the following " +
                requesterRole + " account:\n\n" +
                "Name: " + requesterName + "\n" +
                "Email: " + requesterEmail + "\n\n" +
                "If this was not expected, please review this account's activity.\n\n" +
                "— SmartStock Team");
    }
}
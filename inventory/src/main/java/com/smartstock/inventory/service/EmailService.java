package com.smartstock.inventory.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    public void sendOtp(String email, String otp) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(email);
        message.setSubject("SmartStock OTP Verification");
        message.setText(
                "Your OTP is : " + otp +
                "\n\nDo not share this OTP with anyone."
        );
        mailSender.send(message);
    }

    // 🔑 NEW: Forgot-password OTP — user's own email ku
    public void sendPasswordResetOtp(String toEmail, String fullName, String otp) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(toEmail);
        message.setSubject("SmartStock — Password Reset OTP");
        message.setText(
                "Hello " + (fullName != null ? fullName : "") + ",\n\n" +
                "We received a request to reset your SmartStock password.\n" +
                "Your OTP is: " + otp + "\n\n" +
                "This OTP is valid for a short time. If you did not request this, " +
                "please ignore this email or contact support.\n\n" +
                "Do not share this OTP with anyone.\n\n" +
                "— SmartStock Team"
        );
        mailSender.send(message);
    }

    // 🔑 NEW: Notify "one level up" person (owner/master-admin) that
    // a password reset was requested.
    public void sendPasswordResetNotification(String toEmail, String requesterName,
                                               String requesterEmail, String requesterRole) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(toEmail);
        message.setSubject("SmartStock — Password Reset Alert");
        message.setText(
                "Hello,\n\n" +
                "This is a notification that a password reset was requested for the following " +
                requesterRole + " account:\n\n" +
                "Name: " + requesterName + "\n" +
                "Email: " + requesterEmail + "\n\n" +
                "If this was not expected, please review this account's activity.\n\n" +
                "— SmartStock Team"
        );
        mailSender.send(message);
    }
}
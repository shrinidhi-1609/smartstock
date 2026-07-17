package com.smartstock.inventory.controller;

import com.smartstock.inventory.entity.User;
import com.smartstock.inventory.repository.UserRepository;
import com.smartstock.inventory.service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.Random;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:3000")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JavaMailSender mailSender;

    @Autowired
    private EmailService emailService;

    @Value("${app.master-admin-email:}")
    private String masterAdminEmail;

    // ── REGISTER ─────────────────────────────────────────────────
    // 🔑 CHANGED: email ippo optional. OTP இங்க generate pண்ணாம், neradiya
    // save pண்ணிடுவோம் — login page-la already Phone+OTP gate irukku,
    // adhே use pண்ணி verify aagும். Idhை double-verification தவிர்க்கறோம்.
    @PostMapping("/register")
    public ResponseEntity<String> register(@RequestBody User user) {

        if (user.getPhone() == null || user.getPhone().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Phone number is required");
        }

        if (userRepository.findByPhone(user.getPhone().trim()).isPresent()) {
            return ResponseEntity.badRequest().body("Phone number already registered!");
        }

        if (user.getEmail() != null && !user.getEmail().trim().isEmpty()
                && userRepository.findByEmail(user.getEmail().trim()).isPresent()) {
            return ResponseEntity.badRequest().body("Email already registered!");
        }

        // Empty string email na null ah normalize pண்ணுங்க (unique constraint issues தவிர்க்க)
        if (user.getEmail() != null && user.getEmail().trim().isEmpty()) {
            user.setEmail(null);
        }

        user.setOtp(null); // registration-la OTP தேவை இல்லை, login-la generate aagும்
        userRepository.save(user);

        return ResponseEntity.ok("Registration successful");
    }

    // ── LOGIN (email/password — Staff continues to use this) ──────
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String email    = body.get("email");
        String password = body.get("password");

        if (email == null || password == null) {
            return ResponseEntity.ok(Map.of("message", "Email and password are required"));
        }

        Optional<User> userOpt = userRepository.findByEmail(email.trim());

        if (userOpt.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "Email not found. Please register first."));
        }

        User user = userOpt.get();

        if (!password.equals(user.getPassword())) {
            return ResponseEntity.ok(Map.of("message", "Incorrect password. Please try again."));
        }

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Login Success");
        response.put("role", user.getRole() != null ? user.getRole() : "ADMIN");
        response.put("email", user.getEmail());
        response.put("id", user.getId());
        response.put("ownerId", user.getEffectiveOwnerId());
        response.put("fullName", user.getFullName() != null ? user.getFullName() : "");
        response.put("assignedBusinessType", user.getAssignedBusinessType());
        response.put("assignedBranchName", user.getAssignedBranchName());

        return ResponseEntity.ok(response);
    }

    // ── GET USER ─────────────────────────────────────────────────
    @GetMapping("/user")
    public ResponseEntity<?> getUser(@RequestParam String email) {

        Optional<User> userOpt = userRepository.findByEmail(email.trim());

        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        User user = userOpt.get();

        Map<String, Object> userData = new HashMap<>();
        userData.put("id",             user.getId());
        userData.put("fullName",       user.getFullName());
        userData.put("email",          user.getEmail());
        userData.put("phone",          user.getPhone());
        userData.put("city",           user.getCity());
        userData.put("state",          user.getState());
        userData.put("pincode",        user.getPincode());
        userData.put("country",        user.getCountry());
        userData.put("companyName",    user.getCompanyName());
        userData.put("businessType",   user.getBusinessType());
        userData.put("numberOfStores", user.getNumberOfStores());
        userData.put("businessesJson", user.getBusinessesJson());
        userData.put("ownerId",        user.getEffectiveOwnerId());

        System.out.println("Returning userData: " + userData);

        return ResponseEntity.ok(userData);
    }

    // ── VERIFY OTP (legacy registration flow — no longer called from Register.jsx) ──
    @PostMapping("/verify-otp")
    public String verifyOtp(@RequestBody Map<String, String> body) {

        String email = body.get("email");
        String otp   = body.get("otp");

        Optional<User> userOpt = userRepository.findByEmail(email);

        if (userOpt.isEmpty()) return "User not found";

        User user = userOpt.get();

        if (otp != null && otp.equals(user.getOtp())) {
            user.setOtp(null);
            userRepository.save(user);
            return "OTP Verified";
        }
        return "Invalid OTP";
    }

    // ── FORGOT PASSWORD (Step 1: request OTP) ─────────────────────
    @PostMapping("/forgot-password")
    public ResponseEntity<String> forgotPassword(@RequestBody Map<String, String> body) {
        String email = body.get("email");

        if (email == null || email.trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Email is required");
        }

        Optional<User> userOpt = userRepository.findByEmail(email.trim());
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(404).body("No account found with this email");
        }

        User user = userOpt.get();

        String otp = String.valueOf(100000 + new Random().nextInt(900000));
        user.setOtp(otp);
        userRepository.save(user);

        try {
            emailService.sendPasswordResetOtp(user.getEmail(), user.getFullName(), otp);
        } catch (Exception e) {
            System.err.println("Failed to send OTP email: " + e.getMessage());
            return ResponseEntity.status(500).body("Failed to send OTP email. Please try again.");
        }

        try {
            if ("STAFF".equals(user.getRole())) {
                Optional<User> ownerOpt = userRepository.findById(user.getEffectiveOwnerId());
                if (ownerOpt.isPresent()) {
                    User owner = ownerOpt.get();
                    emailService.sendPasswordResetNotification(
                        owner.getEmail(), user.getFullName(), user.getEmail(), "staff"
                    );
                }
            } else {
                if (masterAdminEmail != null && !masterAdminEmail.trim().isEmpty()) {
                    emailService.sendPasswordResetNotification(
                        masterAdminEmail, user.getFullName(), user.getEmail(), "admin"
                    );
                }
            }
        } catch (Exception e) {
            System.err.println("Failed to send notification email: " + e.getMessage());
        }

        return ResponseEntity.ok("OTP sent to your registered email");
    }

    // ── RESET PASSWORD (Step 2: verify OTP + set new password) ────
    @PostMapping("/reset-password")
    public ResponseEntity<String> resetPassword(@RequestBody Map<String, String> body) {
        String email       = body.get("email");
        String otp         = body.get("otp");
        String newPassword = body.get("newPassword");

        if (email == null || otp == null || newPassword == null || newPassword.trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Email, OTP and new password are required");
        }

        Optional<User> userOpt = userRepository.findByEmail(email.trim());
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(404).body("Account not found");
        }

        User user = userOpt.get();

        if (user.getOtp() == null || !user.getOtp().equals(otp)) {
            return ResponseEntity.badRequest().body("Invalid or expired OTP");
        }

        user.setPassword(newPassword);
        user.setOtp(null);
        userRepository.save(user);

        return ResponseEntity.ok("Password reset successful");
    }

    // ── ADD STAFF ────────────────────────────────────────────────
    @PostMapping("/add-staff")
    public ResponseEntity<String> addStaff(@RequestBody Map<String, String> body) {
        String adminEmail          = body.get("adminEmail");
        String staffName           = body.get("staffName");
        String staffEmail          = body.get("staffEmail");
        String staffPassword       = body.get("staffPassword");
        String assignedBusinessType = body.get("assignedBusinessType");
        String assignedBranchName   = body.get("assignedBranchName");

        if (adminEmail == null || staffName == null
                || staffEmail == null || staffPassword == null
                || assignedBusinessType == null || assignedBranchName == null) {
            return ResponseEntity.badRequest().body("All fields are required, including branch assignment");
        }

        Optional<User> adminOpt = userRepository.findByEmail(adminEmail.trim());
        if (adminOpt.isEmpty()) {
            return ResponseEntity.status(404).body("Admin account not found");
        }
        User admin = adminOpt.get();

        if (!"ADMIN".equals(admin.getRole())) {
            return ResponseEntity.status(403).body("Access denied: Only admins can add staff");
        }

        if (userRepository.findByEmail(staffEmail.trim()).isPresent()) {
            return ResponseEntity.badRequest().body("This email is already registered");
        }

        User staff = new User();
        staff.setFullName(staffName);
        staff.setEmail(staffEmail.trim());
        staff.setPassword(staffPassword);
        staff.setRole("STAFF");
        staff.setBusinessType(admin.getBusinessType());
        staff.setCompanyName(admin.getCompanyName());
        staff.setCity(admin.getCity());
        staff.setState(admin.getState());
        staff.setPincode(admin.getPincode());
        staff.setCountry(admin.getCountry());
        staff.setNumberOfStores(admin.getNumberOfStores());
        staff.setBusinessesJson(admin.getBusinessesJson());
        staff.setOwnerId(admin.getEffectiveOwnerId());

        staff.setAssignedBusinessType(assignedBusinessType);
        staff.setAssignedBranchName(assignedBranchName);

        userRepository.save(staff);

        return ResponseEntity.ok("Staff account created");
    }

    // ── SEND LOGIN OTP (Admin phone login) ─────────────────────────
    @PostMapping("/send-login-otp")
    public ResponseEntity<?> sendLoginOtp(@RequestBody Map<String, String> body) {
        String phone = body.get("phone");

        if (phone == null || phone.trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Phone number is required");
        }

        Optional<User> userOpt = userRepository.findByPhone(phone.trim());
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(404).body("Phone number not registered");
        }

        String otp = String.valueOf(100000 + new Random().nextInt(900000));
        User user = userOpt.get();
        user.setOtp(otp);
        userRepository.save(user);

        System.out.println("========================================");
        System.out.println("DEMO OTP for " + phone + " : " + otp);
        System.out.println("========================================");

        // 🔑 DEMO MODE: OTP-ஐயும் response-ல திருப்பி அனுப்புறோம்
        // production-ல idha remove pண்ணி real SMS integrate pண்ணணும்
        Map<String, String> response = new HashMap<>();
        response.put("message", "OTP sent");
        response.put("demoOtp", otp);
        return ResponseEntity.ok(response);
    }

    // ── VERIFY LOGIN OTP (Admin phone login) ────────────────────────
    @PostMapping("/verify-login-otp")
    public ResponseEntity<?> verifyLoginOtp(@RequestBody Map<String, String> body) {
        String phone = body.get("phone");
        String otp   = body.get("otp");

        Optional<User> userOpt = userRepository.findByPhone(phone.trim());
        if (userOpt.isEmpty() || otp == null || !otp.equals(userOpt.get().getOtp())) {
            return ResponseEntity.badRequest().body("Invalid OTP");
        }

        User user = userOpt.get();
        user.setOtp(null);
        userRepository.save(user);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Login Success");
        response.put("role", user.getRole() != null ? user.getRole() : "ADMIN");
        response.put("id", user.getId());
        response.put("ownerId", user.getEffectiveOwnerId());
        response.put("fullName", user.getFullName());
        response.put("assignedBusinessType", user.getAssignedBusinessType());
        response.put("assignedBranchName", user.getAssignedBranchName());
        return ResponseEntity.ok(response);
    }

    // ── GET USER BY PHONE (for Login.jsx finishLogin) ────────────────
    @GetMapping("/user-by-phone")
    public ResponseEntity<?> getUserByPhone(@RequestParam String phone) {
        Optional<User> userOpt = userRepository.findByPhone(phone.trim());
        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        User user = userOpt.get();

        Map<String, Object> userData = new HashMap<>();
        userData.put("id", user.getId());
        userData.put("fullName", user.getFullName());
        userData.put("phone", user.getPhone());
        userData.put("email", user.getEmail());
        userData.put("city", user.getCity());
        userData.put("state", user.getState());
        userData.put("pincode", user.getPincode());
        userData.put("country", user.getCountry());
        userData.put("companyName", user.getCompanyName());
        userData.put("businessType", user.getBusinessType());
        userData.put("numberOfStores", user.getNumberOfStores());
        userData.put("businessesJson", user.getBusinessesJson());
        userData.put("ownerId", user.getEffectiveOwnerId());

        return ResponseEntity.ok(userData);
    }
}
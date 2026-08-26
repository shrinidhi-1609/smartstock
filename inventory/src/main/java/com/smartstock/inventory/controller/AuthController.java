package com.smartstock.inventory.controller;

import com.smartstock.inventory.entity.User;
import com.smartstock.inventory.repository.UserRepository;
import com.smartstock.inventory.service.EmailService;
import com.smartstock.inventory.service.SmsService;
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

    @Autowired
    private SmsService smsService;

    @Value("${app.master-admin-email:}")
    private String masterAdminEmail;

    // ── REGISTER ─────────────────────────────────────────────────
    // 🔑 CHANGED: email ippo OPTIONAL. Phone number mattum mandatory.
    // Email kudutha, OTP anுப்பி isVerified=false-ஆ save pண்ணி verify
    // pண்ண sொல்றோம். Email illama register pண்ணினா, OTP step skip pண்ணி
    // directly isVerified=true-ஆ save pண்றோம் (verify pண்ண vேறே vazhi illa
    // since email illa).
    // 🔑 NEW FIX: role ippo explicit ah "ADMIN" set pண்றோம் — idhу illama
    // DB-la role = NULL ah save aagி, addStaff() la "Access denied" wrong
    // ah varum bug irundhுchу.
    @PostMapping("/register")
    public ResponseEntity<String> register(@RequestBody User user) {

        if (user.getPhone() == null || user.getPhone().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Phone number is required");
        }

        if (userRepository.findByPhone(user.getPhone().trim()).isPresent()) {
            return ResponseEntity.badRequest().body("Phone number already registered!");
        }

        // 🔑 NEW FIX: self-registration mூlam vandhு user எப்போதுமே ADMIN
        // (staff accounts idhு vazhi create aagாthு, adhுக்கு add-staff
        // endpoint venaam vечுkalam, adhு already role="STAFF" set pண்றுthு).
        if (user.getRole() == null || user.getRole().trim().isEmpty()) {
            user.setRole("ADMIN");
        }

        boolean hasEmail = user.getEmail() != null && !user.getEmail().trim().isEmpty();

        if (hasEmail) {
            user.setEmail(user.getEmail().trim());
            if (userRepository.findByEmail(user.getEmail()).isPresent()) {
                return ResponseEntity.badRequest().body("Email already registered!");
            }
        } else {
            // empty string DB-ku null-ஆ save pண்றோம் (unique constraint issue வராம)
            user.setEmail(null);
        }

        if (hasEmail) {
            String otp = String.valueOf(100000 + new Random().nextInt(900000));
            user.setOtp(otp);
            user.setIsVerified(false);
            userRepository.save(user);

            try {
                emailService.sendOtp(user.getEmail(), otp);
            } catch (Exception e) {
                System.err.println("Failed to send registration OTP email: " + e.getMessage());
                return ResponseEntity.status(500).body("Registration saved but failed to send OTP email. Please try Resend OTP.");
            }

            return ResponseEntity.ok("Registration successful. OTP sent to your email — please verify to continue.");
        } else {
            user.setOtp(null);
            user.setIsVerified(true);
            userRepository.save(user);

            return ResponseEntity.ok("Registration successful.");
        }
    }

    // ── VERIFY REGISTRATION OTP (Step 2: completes registration) ───
    @PostMapping("/verify-registration-otp")
    public ResponseEntity<?> verifyRegistrationOtp(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String otp   = body.get("otp");

        if (email == null || otp == null) {
            return ResponseEntity.badRequest().body("Email and OTP are required");
        }

        Optional<User> userOpt = userRepository.findByEmail(email.trim());
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(404).body("Account not found");
        }

        User user = userOpt.get();

        if (user.getOtp() == null || !user.getOtp().equals(otp.trim())) {
            return ResponseEntity.badRequest().body("Invalid or expired OTP");
        }

        user.setOtp(null);
        user.setIsVerified(true);
        userRepository.save(user);

        return ResponseEntity.ok("Email verified successfully. You can now log in.");
    }

    // ── RESEND REGISTRATION OTP ──────────────────────────────────
    @PostMapping("/resend-registration-otp")
    public ResponseEntity<String> resendRegistrationOtp(@RequestBody Map<String, String> body) {
        String email = body.get("email");

        if (email == null || email.trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Email is required");
        }

        Optional<User> userOpt = userRepository.findByEmail(email.trim());
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(404).body("Account not found");
        }

        User user = userOpt.get();

        if (Boolean.TRUE.equals(user.getIsVerified())) {
            return ResponseEntity.badRequest().body("This account is already verified");
        }

        String otp = String.valueOf(100000 + new Random().nextInt(900000));
        user.setOtp(otp);
        userRepository.save(user);

        try {
            emailService.sendOtp(user.getEmail(), otp);
        } catch (Exception e) {
            System.err.println("Failed to resend OTP email: " + e.getMessage());
            return ResponseEntity.status(500).body("Failed to resend OTP. Please try again.");
        }

        return ResponseEntity.ok("OTP resent to your email");
    }

    // ── LOGIN (email/password — Staff continues to use this) ──────
    // 🔑 CHANGED: unverified accounts login pண்ண muடியாது — email verify
    // pண்ணும் varைக்கும் block aagும்.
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

        if (!Boolean.TRUE.equals(user.getIsVerified())) {
            return ResponseEntity.ok(Map.of(
                "message", "Please verify your email before logging in.",
                "needsVerification", "true",
                "email", user.getEmail()
            ));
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
    // 🔑 CHANGED: staff accounts admin-ஆல் create pண்ணப்படுவதால், idha
    // trusted-ஆ treat pண்ணி isVerified=true-ஆவே save pண்றோம் (extra OTP
    // step staff-ku தேவை இல்லை).
    // 🔑 NEW FIX: role check ippo null-ah "legacy admin" ah treat pண்ணுthு —
    // ("Access denied" bug: paழya accounts la role never set pண்ணப்படாதது
    // мூlam DB-la role=NULL irundhுchу, adhுனாலе real admins கூட block
    // aaguthu munnadi).
    @PostMapping("/add-staff")
    public ResponseEntity<String> addStaff(@RequestBody Map<String, String> body) {
        String adminId               = body.get("adminId");
        String staffName             = body.get("staffName");
        String staffEmail            = body.get("staffEmail");
        String staffPassword         = body.get("staffPassword");
        String assignedBusinessType  = body.get("assignedBusinessType");
        String assignedBranchName    = body.get("assignedBranchName");

        if (adminId == null || staffName == null
                || staffEmail == null || staffPassword == null
                || assignedBusinessType == null || assignedBranchName == null) {
            return ResponseEntity.badRequest().body("All fields are required, including branch assignment");
        }

        // 🔑 CHANGED: admin ippo ID vechu find pண்றோம் (email vечு illa) —
        // admin phone-only ah register pண்ணி இருந்தா email null ah irukும்.
        Long adminIdLong;
        try {
            adminIdLong = Long.parseLong(adminId.trim());
        } catch (NumberFormatException nfe) {
            return ResponseEntity.badRequest().body("Invalid admin ID");
        }

        Optional<User> adminOpt = userRepository.findById(adminIdLong);
        if (adminOpt.isEmpty()) {
            return ResponseEntity.status(404).body("Admin account not found");
        }
        User admin = adminOpt.get();

        // 🔑 NEW FIX: role == null ah irundha (legacy account, register()
        // paழya version-la role never set pண்ணப்படாதது), adha admin ah
        // assume pண்றோம். role explicit ah "STAFF" ah irundha mattum block.
        if (admin.getRole() != null && !"ADMIN".equals(admin.getRole())) {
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
        staff.setIsVerified(true);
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

        boolean smsSent = smsService.sendOtp(phone.trim(), otp);

        System.out.println("========================================");
        System.out.println("OTP for " + phone + " : " + otp + " | SMS sent: " + smsSent);
        System.out.println("========================================");

        Map<String, String> response = new HashMap<>();
        response.put("message", smsSent ? "OTP sent to your phone" : "OTP generated (SMS failed — check server logs)");
        // fallback: SMS fail aana kooda demo mode-ah screen-la kaamikka, idha vechukalam
        if (!smsSent) {
            response.put("demoOtp", otp);
        }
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

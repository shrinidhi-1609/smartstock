package com.smartstock.inventory.controller;

import com.smartstock.inventory.entity.ActivityLog;
import com.smartstock.inventory.entity.User;
import com.smartstock.inventory.repository.ActivityLogRepository;
import com.smartstock.inventory.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/staff")
@CrossOrigin(origins = "http://localhost:3000")
public class StaffController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ActivityLogRepository activityLogRepository;

    // 🔑 Helper: ownerId nu vandha id, real ah ADMIN role thaana nu check pண்ணும்
    private boolean isValidAdmin(Long ownerId) {
        if (ownerId == null) return false;
        Optional<User> userOpt = userRepository.findById(ownerId);
        return userOpt.isPresent() && "ADMIN".equals(userOpt.get().getRole());
    }

    // Admin oda keezha ella staff um list pண்ணும்
    @GetMapping("/list")
    public ResponseEntity<?> listStaff(@RequestParam Long ownerId) {
        if (!isValidAdmin(ownerId)) {
            return ResponseEntity.status(403).body("Access denied: Admins only");
        }
        List<User> staff = userRepository.findByOwnerIdAndRole(ownerId, "STAFF");
        return ResponseEntity.ok(staff);
    }

    // Specific staff oda activity history — idhுவும் admin mattum paakанும்
    @GetMapping("/{staffId}/activity")
    public ResponseEntity<?> staffActivity(
            @PathVariable Long staffId,
            @RequestParam Long ownerId) {
        if (!isValidAdmin(ownerId)) {
            return ResponseEntity.status(403).body("Access denied: Admins only");
        }
        List<ActivityLog> logs = activityLogRepository.findByStaffIdOrderByCreatedAtDesc(staffId);
        return ResponseEntity.ok(logs);
    }

    // Owner ku keezha ella staff activity um onnu serthu paakka
    @GetMapping("/activity")
    public ResponseEntity<?> allActivity(@RequestParam Long ownerId) {
        if (!isValidAdmin(ownerId)) {
            return ResponseEntity.status(403).body("Access denied: Admins only");
        }
        List<ActivityLog> logs = activityLogRepository.findByOwnerIdOrderByCreatedAtDesc(ownerId);
        return ResponseEntity.ok(logs);
    }
}
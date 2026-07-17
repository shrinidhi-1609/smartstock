package com.smartstock.inventory.repository;

import com.smartstock.inventory.entity.ActivityLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ActivityLogRepository extends JpaRepository<ActivityLog, Long> {
    List<ActivityLog> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);
    List<ActivityLog> findByStaffIdOrderByCreatedAtDesc(Long staffId);
}
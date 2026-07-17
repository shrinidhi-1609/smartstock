package com.smartstock.inventory.service;

import com.smartstock.inventory.entity.ActivityLog;
import com.smartstock.inventory.repository.ActivityLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ActivityLogService {

    @Autowired
    private ActivityLogRepository activityLogRepository;

    public void log(Long ownerId, Long staffId, String staffName,
                     String action, String entityType,
                     String entityName, String description) {

        ActivityLog log = new ActivityLog();
        log.setOwnerId(ownerId);
        log.setStaffId(staffId);
        log.setStaffName(staffName);
        log.setAction(action);
        log.setEntityType(entityType);
        log.setEntityName(entityName);
        log.setDescription(description);
        activityLogRepository.save(log);
    }
}
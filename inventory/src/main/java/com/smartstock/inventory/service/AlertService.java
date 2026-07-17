package com.smartstock.inventory.service;

import com.smartstock.inventory.entity.Alert;
import com.smartstock.inventory.repository.AlertRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class AlertService {

    private final AlertRepository alertRepository;

    public AlertService(AlertRepository alertRepository) {
        this.alertRepository = alertRepository;
    }

    public List<Alert> getAllAlerts() {
        return alertRepository.findAll();
    }

    public List<Alert> getUnresolvedAlerts() {
        return alertRepository.findByIsResolvedFalse();
    }

    public Alert createAlert(Alert alert) {
        return alertRepository.save(alert);
    }

    public Alert resolveAlert(Long id) {
        Alert existing = alertRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Alert not found"));
        existing.setIsResolved(true);
        return alertRepository.save(existing);
    }

    public void deleteAlert(Long id) {
        alertRepository.deleteById(id);
    }
}
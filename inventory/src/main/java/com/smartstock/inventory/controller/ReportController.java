package com.smartstock.inventory.controller;

import com.smartstock.inventory.dto.ChartDataDTO;
import com.smartstock.inventory.dto.ReportResponse;
import com.smartstock.inventory.service.ReportGenerationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "*")
public class ReportController {

    @Autowired
    private ReportGenerationService reportGenerationService;

    /**
     * Generate report (chart or CSV) based on natural language query
     * 
     * Examples:
     * POST /api/reports/generate
     * {
     *   "query": "என்ன விற்றேன் கடைசி மாசம் report-ல?",
     *   "ownerId": "owner123",
     *   "businessType": "pharmacy"
     * }
     * 
     * Response (if CSV):
     * - Headers: Content-Type: text/csv, Content-Disposition: attachment
     * - Body: CSV bytes
     * 
     * Response (if Chart):
     * {
     *   "status": "success",
     *   "message": "Chart data generated successfully",
     *   "chartData": {
     *     "reportType": "sales",
     *     "timeframe": "month",
     *     "labels": ["01-Jan", "02-Jan", ...],
     *     "datasets": [{...}],
     *     "summary": {...}
     *   },
     *   "pdfData": null
     * }
     */
    @PostMapping("/generate")
    public ResponseEntity<?> generateReport(
            @RequestBody GenerateReportRequest request) {
        
        if (request.getQuery() == null || request.getQuery().isEmpty()) {
            return ResponseEntity.badRequest()
                .body(new ReportResponse("error", "Query cannot be empty", null, null));
        }

        if (request.getOwnerId() == null || request.getOwnerId().isEmpty()) {
            return ResponseEntity.badRequest()
                .body(new ReportResponse("error", "OwnerId is required", null, null));
        }

        // 🔧 FIX: businessType is now required — without it, reports pulled
        // sales across ALL of an owner's businesses (e.g. supermarket +
        // pharmacy under one account), so every report showed supermarket
        // data no matter which business it was requested for.
        if (request.getBusinessType() == null || request.getBusinessType().isEmpty()) {
            return ResponseEntity.badRequest()
                .body(new ReportResponse("error", "BusinessType is required", null, null));
        }

        try {
            ReportResponse response = reportGenerationService.generateReport(
                request.getQuery(),
                request.getOwnerId(),
                request.getBusinessType()
            );

            // If CSV (field name kept as pdfData from the old DTO — now holds CSV bytes), return as file download
            if (response.getPdfData() != null && response.getPdfData().length > 0) {
                HttpHeaders headers = new HttpHeaders();
                headers.setContentType(MediaType.parseMediaType("text/csv"));
                headers.setContentDispositionFormData("attachment", 
                    "sales_report_" + System.currentTimeMillis() + ".csv");
                return new ResponseEntity<>(response.getPdfData(), headers, HttpStatus.OK);
            }

            // Otherwise return chart data as JSON
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new ReportResponse("error", 
                    "Report generation failed: " + e.getMessage(), null, null));
        }
    }

    /**
     * Generate chart data only (not CSV)
     * Returns chart-ready data structure with labels, datasets, and summary
     */
    @PostMapping("/chart")
    public ResponseEntity<?> generateChart(
            @RequestBody GenerateReportRequest request) {
        
        if (request.getQuery() == null || request.getQuery().isEmpty()) {
            return ResponseEntity.badRequest()
                .body(new ReportResponse("error", "Query cannot be empty", null, null));
        }

        if (request.getBusinessType() == null || request.getBusinessType().isEmpty()) {
            return ResponseEntity.badRequest()
                .body(new ReportResponse("error", "BusinessType is required", null, null));
        }

        // Force chart format
        String modifiedQuery = request.getQuery() + " (show as chart)";
        
        ReportResponse response = reportGenerationService.generateReport(
            modifiedQuery,
            request.getOwnerId(),
            request.getBusinessType()
        );

        if (!response.isSuccess()) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }

        return ResponseEntity.ok(response);
    }

    /**
     * Generate CSV only (not chart data)
     * Returns CSV file for download
     */
    @PostMapping("/pdf")
    public ResponseEntity<?> generateCsvReport(
            @RequestBody GenerateReportRequest request) {
        
        if (request.getQuery() == null || request.getQuery().isEmpty()) {
            return ResponseEntity.badRequest()
                .body(new ReportResponse("error", "Query cannot be empty", null, null));
        }

        if (request.getBusinessType() == null || request.getBusinessType().isEmpty()) {
            return ResponseEntity.badRequest()
                .body(new ReportResponse("error", "BusinessType is required", null, null));
        }

        // Force CSV/downloadable format
        String modifiedQuery = request.getQuery() + " (as report)";
        
        ReportResponse response = reportGenerationService.generateReport(
            modifiedQuery,
            request.getOwnerId(),
            request.getBusinessType()
        );

        if (response.getPdfData() == null || response.getPdfData().length == 0) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new ReportResponse("error", "Report generation failed", null, null));
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("text/csv"));
        headers.setContentDispositionFormData("attachment", 
            "sales_report_" + System.currentTimeMillis() + ".csv");
        
        return new ResponseEntity<>(response.getPdfData(), headers, HttpStatus.OK);
    }

    // ==================== REQUEST DTO ====================

    public static class GenerateReportRequest {
        private String query;
        private String ownerId;
        private String businessType;

        public GenerateReportRequest() {}

        public GenerateReportRequest(String query, String ownerId, String businessType) {
            this.query = query;
            this.ownerId = ownerId;
            this.businessType = businessType;
        }

        public String getQuery() { return query; }
        public void setQuery(String query) { this.query = query; }

        public String getOwnerId() { return ownerId; }
        public void setOwnerId(String ownerId) { this.ownerId = ownerId; }

        public String getBusinessType() { return businessType; }
        public void setBusinessType(String businessType) { this.businessType = businessType; }
    }
}
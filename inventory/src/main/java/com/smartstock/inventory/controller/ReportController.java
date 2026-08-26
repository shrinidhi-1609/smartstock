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
     * Generate report (chart or PDF) based on natural language query
     * 
     * Examples:
     * POST /api/reports/generate
     * {
     *   "query": "என்ன விற்றேன் கடைசி மாசம் PDF-ல?",
     *   "ownerId": "owner123"
     * }
     * 
     * Response (if PDF):
     * - Headers: Content-Type: application/pdf, Content-Disposition: attachment
     * - Body: PDF bytes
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

        try {
            ReportResponse response = reportGenerationService.generateReport(
                request.getQuery(),
                request.getOwnerId()
            );

            // If PDF, return as file download
            if (response.getPdfData() != null && response.getPdfData().length > 0) {
                HttpHeaders headers = new HttpHeaders();
                headers.setContentType(MediaType.APPLICATION_PDF);
                headers.setContentDispositionFormData("attachment", 
                    "sales_report_" + System.currentTimeMillis() + ".pdf");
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
     * Generate chart data only (not PDF)
     * Returns chart-ready data structure with labels, datasets, and summary
     */
    @PostMapping("/chart")
    public ResponseEntity<?> generateChart(
            @RequestBody GenerateReportRequest request) {
        
        if (request.getQuery() == null || request.getQuery().isEmpty()) {
            return ResponseEntity.badRequest()
                .body(new ReportResponse("error", "Query cannot be empty", null, null));
        }

        // Force chart format
        String modifiedQuery = request.getQuery() + " (show as chart)";
        
        ReportResponse response = reportGenerationService.generateReport(
            modifiedQuery,
            request.getOwnerId()
        );

        if (!response.isSuccess()) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }

        return ResponseEntity.ok(response);
    }

    /**
     * Generate PDF only (not chart data)
     * Returns PDF file for download
     */
    @PostMapping("/pdf")
    public ResponseEntity<?> generatePDF(
            @RequestBody GenerateReportRequest request) {
        
        if (request.getQuery() == null || request.getQuery().isEmpty()) {
            return ResponseEntity.badRequest()
                .body(new ReportResponse("error", "Query cannot be empty", null, null));
        }

        // Force PDF format
        String modifiedQuery = request.getQuery() + " (as PDF)";
        
        ReportResponse response = reportGenerationService.generateReport(
            modifiedQuery,
            request.getOwnerId()
        );

        if (response.getPdfData() == null || response.getPdfData().length == 0) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new ReportResponse("error", "PDF generation failed", null, null));
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("attachment", 
            "sales_report_" + System.currentTimeMillis() + ".pdf");
        
        return new ResponseEntity<>(response.getPdfData(), headers, HttpStatus.OK);
    }

    // ==================== REQUEST DTO ====================

    public static class GenerateReportRequest {
        private String query;
        private String ownerId;

        public GenerateReportRequest() {}

        public GenerateReportRequest(String query, String ownerId) {
            this.query = query;
            this.ownerId = ownerId;
        }

        public String getQuery() { return query; }
        public void setQuery(String query) { this.query = query; }

        public String getOwnerId() { return ownerId; }
        public void setOwnerId(String ownerId) { this.ownerId = ownerId; }
    }
}
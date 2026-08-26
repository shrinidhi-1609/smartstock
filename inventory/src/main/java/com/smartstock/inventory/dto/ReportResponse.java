package com.smartstock.inventory.dto;

public class ReportResponse {
    private String status;          // "success" or "error"
    private String message;
    private ChartDataDTO chartData; // For chart responses
    private byte[] pdfData;         // For PDF responses

    public ReportResponse() {}

    public ReportResponse(String status, String message, ChartDataDTO chartData, byte[] pdfData) {
        this.status = status;
        this.message = message;
        this.chartData = chartData;
        this.pdfData = pdfData;
    }

    // Getters and Setters
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public ChartDataDTO getChartData() { return chartData; }
    public void setChartData(ChartDataDTO chartData) { this.chartData = chartData; }

    public byte[] getPdfData() { return pdfData; }
    public void setPdfData(byte[] pdfData) { this.pdfData = pdfData; }

    public boolean isSuccess() {
        return "success".equalsIgnoreCase(status);
    }
}
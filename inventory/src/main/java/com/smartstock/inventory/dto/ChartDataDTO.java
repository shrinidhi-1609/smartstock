package com.smartstock.inventory.dto;

import java.util.List;
import java.util.Map;

public class ChartDataDTO {
    private String reportType;
    private String timeframe;
    private String generatedAt;
    private List<String> labels;
    private List<Dataset> datasets;
    private Map<String, Object> summary;

    public ChartDataDTO() {}

    public ChartDataDTO(String reportType, String timeframe, List<String> labels, 
                       List<Dataset> datasets, Map<String, Object> summary) {
        this.reportType = reportType;
        this.timeframe = timeframe;
        this.labels = labels;
        this.datasets = datasets;
        this.summary = summary;
    }

    // Getters and Setters
    public String getReportType() { return reportType; }
    public void setReportType(String reportType) { this.reportType = reportType; }

    public String getTimeframe() { return timeframe; }
    public void setTimeframe(String timeframe) { this.timeframe = timeframe; }

    public String getGeneratedAt() { return generatedAt; }
    public void setGeneratedAt(String generatedAt) { this.generatedAt = generatedAt; }

    public List<String> getLabels() { return labels; }
    public void setLabels(List<String> labels) { this.labels = labels; }

    public List<Dataset> getDatasets() { return datasets; }
    public void setDatasets(List<Dataset> datasets) { this.datasets = datasets; }

    public Map<String, Object> getSummary() { return summary; }
    public void setSummary(Map<String, Object> summary) { this.summary = summary; }

    // Dataset inner class
    public static class Dataset {
        private String label;
        private List<Double> data;
        private String backgroundColor;
        private String borderColor;

        public Dataset() {}

        public Dataset(String label, List<Double> data, String backgroundColor, String borderColor) {
            this.label = label;
            this.data = data;
            this.backgroundColor = backgroundColor;
            this.borderColor = borderColor;
        }

        public String getLabel() { return label; }
        public void setLabel(String label) { this.label = label; }

        public List<Double> getData() { return data; }
        public void setData(List<Double> data) { this.data = data; }

        public String getBackgroundColor() { return backgroundColor; }
        public void setBackgroundColor(String backgroundColor) { this.backgroundColor = backgroundColor; }

        public String getBorderColor() { return borderColor; }
        public void setBorderColor(String borderColor) { this.borderColor = borderColor; }
    }
}
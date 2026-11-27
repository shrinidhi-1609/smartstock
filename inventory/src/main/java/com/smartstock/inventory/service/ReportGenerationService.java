package com.smartstock.inventory.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.JsonNode;
import com.smartstock.inventory.dto.ChartDataDTO;
import com.smartstock.inventory.dto.ReportResponse;
import com.smartstock.inventory.entity.Sale;
import com.smartstock.inventory.repository.SaleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.PrintWriter;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ReportGenerationService {

    @Autowired
    private SaleRepository saleRepository;

    @Autowired
    private GeminiService geminiService;

    private final ObjectMapper objectMapper = new ObjectMapper();

    // ==================== INTENT DETECTION ====================

    /**
     * AI-based intent detection using Gemini
     * Parses natural language queries like:
     * - "என்ன விற்றேன் கடைசி மாசம் PDF-ல?" → {format: "pdf", timeframe: "month", reportType: "sales"}
     * - "இந்த வாரத்த சார்ட் காட்டு" → {format: "chart", timeframe: "week", reportType: "sales"}
     *
     * Note: "pdf" format now generates a CSV file instead (openable in Excel).
     * True PDF generation was removed because it needed an extra library
     * (iText/OpenPDF) that wasn't reliably available on the classpath.
     *
     * 🔧 FIX: added businessType param. Previously reports only scoped
     * data by ownerId, so an owner with multiple businesses (e.g.
     * supermarket + pharmacy under one account) always got supermarket
     * data back regardless of which business the report was requested
     * for. businessType now comes from the frontend (the logged-in
     * user's active business context) and is threaded through to the DB query.
     */
    public ReportResponse generateReport(String userQuery, String ownerId, String businessType) {
        try {
            // Step 1: Detect intent using Gemini
            ReportIntent intent = detectIntent(userQuery);
            
            // Step 2: Fetch data based on timeframe (scoped to this business type)
            List<Sale> salesData = fetchSalesData(intent.timeframe, ownerId, businessType);
            
            if (salesData.isEmpty()) {
                return new ReportResponse(
                    "error",
                    "No data found for the selected timeframe",
                    null,
                    null
                );
            }

            // Step 3: Generate CSV/chart based on format
            if ("pdf".equalsIgnoreCase(intent.format)) {
                byte[] csvBytes = generateCSV(salesData, intent);
                return new ReportResponse(
                    "success",
                    "Report generated successfully (CSV)",
                    null,
                    csvBytes
                );
            } else {
                ChartDataDTO chartData = generateChartData(salesData, intent);
                return new ReportResponse(
                    "success",
                    "Chart data generated successfully",
                    chartData,
                    null
                );
            }
        } catch (Exception e) {
            return new ReportResponse(
                "error",
                "Report generation failed: " + e.getMessage(),
                null,
                null
            );
        }
    }

    // ==================== GEMINI INTENT DETECTION ====================

    private ReportIntent detectIntent(String userQuery) {
        String geminiJson = geminiService.detectReportIntent(userQuery);

        if (geminiJson != null && !geminiJson.isEmpty()) {
            try {
                JsonNode node = objectMapper.readTree(geminiJson);
                return new ReportIntent(
                    node.get("format").asText("chart"),
                    node.get("timeframe").asText("month"),
                    node.get("reportType").asText("sales")
                );
            } catch (Exception e) {
                System.err.println("Gemini JSON parse failed, falling back to keyword matching: " + e.getMessage());
            }
        }

        // Fallback: keyword-based intent detection
        return keywordFallback(userQuery);
    }

    private ReportIntent keywordFallback(String query) {
        String q = query.toLowerCase();

        // Detect format
        String format = (q.contains("pdf") || q.contains("download") || 
                        q.contains("report") || q.contains("print")) ? "pdf" : "chart";

        // Detect timeframe
        String timeframe = q.contains("week") || q.contains("வாரம்") ? "week"
                          : q.contains("3 month") || q.contains("quarter") ? "3months"
                          : q.contains("6 month") || q.contains("half") ? "6months"
                          : "month";

        // Detect report type
        String reportType = q.contains("stock") || q.contains("inventory") ? "inventory"
                           : q.contains("forecast") || q.contains("predict") ? "forecast"
                           : "sales";

        return new ReportIntent(format, timeframe, reportType);
    }

    // ==================== DATA FETCHING ====================

    private List<Sale> fetchSalesData(String timeframe, String ownerId, String businessType) {
        Long ownerIdLong = Long.parseLong(ownerId);

        // 🔑 Use the latest sale date FOR THIS BUSINESS TYPE as "today" instead
        // of the real current date. Demo/seed data is often months in the
        // past (or future), so anchoring to LocalDateTime.now() made "this
        // month"/"last week" return zero rows even though data exists.
        // Falls back to the real current time only if this owner+businessType
        // combo has no sales at all yet.
        LocalDateTime referenceNow = saleRepository.findLatestSaleDateForOwner(ownerIdLong, businessType);
        if (referenceNow == null) {
            referenceNow = LocalDateTime.now();
        }

        LocalDateTime startDate;

        switch (timeframe.toLowerCase()) {
            case "week":
                startDate = referenceNow.minusWeeks(1);
                break;
            case "3months":
                startDate = referenceNow.minusMonths(3);
                break;
            case "6months":
                startDate = referenceNow.minusMonths(6);
                break;
            case "month":
            default:
                startDate = referenceNow.minusMonths(1);
                break;
        }

        return saleRepository.findSalesForReport(ownerIdLong, businessType, startDate, referenceNow);
    }

    // ==================== CHART DATA GENERATION ====================

    private ChartDataDTO generateChartData(List<Sale> sales, ReportIntent intent) {
        ChartDataDTO chartData = new ChartDataDTO();
        chartData.setReportType(intent.reportType);
        chartData.setTimeframe(intent.timeframe);
        chartData.setGeneratedAt(LocalDateTime.now().format(DateTimeFormatter.ISO_DATE_TIME));

        if ("sales".equalsIgnoreCase(intent.reportType)) {
            chartData.setLabels(sales.stream()
                .map(s -> s.getSaleDate().format(DateTimeFormatter.ofPattern("dd-MMM")))
                .distinct()
                .collect(Collectors.toList()));

            chartData.setDatasets(Arrays.asList(
                createDataset("Total Sales", sales.stream()
                    .map(Sale::getSalePrice)
                    .map(BigDecimal::doubleValue)
                    .collect(Collectors.toList()), "#4CAF50"),
                
                createDataset("Quantity Sold", sales.stream()
                    .map(s -> (double) s.getQuantitySold())
                    .collect(Collectors.toList()), "#2196F3")
            ));

            // Summary stats
            Map<String, Object> summary = new HashMap<>();
            summary.put("totalSales", sales.stream()
                .map(Sale::getSalePrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add).doubleValue());
            summary.put("totalQuantity", sales.stream()
                .mapToInt(Sale::getQuantitySold)
                .sum());
            summary.put("transactionCount", sales.size());
            summary.put("averageTransactionValue", sales.stream()
                .map(Sale::getSalePrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .divide(BigDecimal.valueOf(Math.max(sales.size(), 1)), 2, java.math.RoundingMode.HALF_UP)
                .doubleValue());

            chartData.setSummary(summary);
        }

        return chartData;
    }

    private ChartDataDTO.Dataset createDataset(String label, List<Double> data, String color) {
        ChartDataDTO.Dataset dataset = new ChartDataDTO.Dataset();
        dataset.setLabel(label);
        dataset.setData(data);
        dataset.setBackgroundColor(color);
        dataset.setBorderColor(color);
        return dataset;
    }

    // ==================== CSV GENERATION (replaces PDF) ====================

    /**
     * Generates a CSV report — opens directly in Excel/Sheets.
     * Replaces the old iText-based PDF generator, which required an
     * extra dependency (iText/OpenPDF) that kept causing
     * NoClassDefFoundError: PdfPTable at startup.
     */
    private byte[] generateCSV(List<Sale> sales, ReportIntent intent) {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        PrintWriter writer = new PrintWriter(baos);

        // Title / meta info
        writer.println("Sales Report");
        writer.println("Generated: " + LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd-MMM-yyyy HH:mm")));
        writer.println("Timeframe: " + intent.timeframe + " | Type: " + intent.reportType);
        writer.println();

        // Summary row
        BigDecimal totalSales = sales.stream()
            .map(Sale::getSalePrice)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        int totalQty = sales.stream().mapToInt(Sale::getQuantitySold).sum();

        double avgTransaction = totalSales.doubleValue() / Math.max(sales.size(), 1);

        writer.println("Total Sales,Total Qty,Transactions,Avg/Transaction");
        writer.printf("%.2f,%d,%d,%.2f%n", totalSales.doubleValue(), totalQty, sales.size(), avgTransaction);
        writer.println();

        // Details table
        writer.println("Date,Product,Qty,Price,Total");

        // ⚠️ If Sale has a getProduct() method, use s.getProduct().getName()
        // Otherwise, use s.getProductName() or whatever field you have
        for (Sale sale : sales) {
            String date = sale.getSaleDate().format(DateTimeFormatter.ofPattern("dd-MMM-yyyy"));
            String product = sale.getProduct().getName();
            int qty = sale.getQuantitySold();
            double price = sale.getSalePrice().divide(BigDecimal.valueOf(qty), 2, java.math.RoundingMode.HALF_UP).doubleValue();
            double total = sale.getSalePrice().doubleValue();

            writer.printf("%s,%s,%d,%.2f,%.2f%n", date, escapeCsv(product), qty, price, total);
        }

        writer.flush();
        writer.close();

        return baos.toByteArray();
    }

    /** Wraps a CSV field in quotes if it contains a comma, to avoid breaking columns. */
    private String escapeCsv(String field) {
        if (field == null) return "";
        if (field.contains(",") || field.contains("\"")) {
            return "\"" + field.replace("\"", "\"\"") + "\"";
        }
        return field;
    }

    // ==================== DTO CLASSES ====================

    public static class ReportIntent {
        public String format;      // "chart" or "pdf"
        public String timeframe;   // "week", "month", "3months", "6months"
        public String reportType;  // "sales", "inventory", "forecast"

        public ReportIntent(String format, String timeframe, String reportType) {
            this.format = format;
            this.timeframe = timeframe;
            this.reportType = reportType;
        }

        public String getFormat() { return format; }
        public String getTimeframe() { return timeframe; }
        public String getReportType() { return reportType; }
    }
}
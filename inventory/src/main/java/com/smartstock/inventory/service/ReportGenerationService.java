package com.smartstock.inventory.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.JsonNode;
import com.smartstock.inventory.dto.ChartDataDTO;
import com.smartstock.inventory.dto.ReportResponse;
import com.smartstock.inventory.model.Sale;
import com.smartstock.inventory.repository.SaleRepository;
import com.itextpdf.text.pdf.PdfPCell;
import com.itextpdf.text.pdf.PdfPTable;
import com.itextpdf.text.pdf.PdfWriter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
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
     */
    public ReportResponse generateReport(String userQuery, String ownerId) {
        try {
            // Step 1: Detect intent using Gemini
            ReportIntent intent = detectIntent(userQuery);
            
            // Step 2: Fetch data based on timeframe
            List<Sale> salesData = fetchSalesData(intent.timeframe, ownerId);
            
            if (salesData.isEmpty()) {
                return new ReportResponse(
                    "error",
                    "No data found for the selected timeframe",
                    null,
                    null
                );
            }

            // Step 3: Generate chart/PDF based on format
            if ("pdf".equalsIgnoreCase(intent.format)) {
                byte[] pdfBytes = generatePDF(salesData, intent);
                return new ReportResponse(
                    "success",
                    "PDF generated successfully",
                    null,
                    pdfBytes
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

    private List<Sale> fetchSalesData(String timeframe, String ownerId) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startDate;

        switch (timeframe.toLowerCase()) {
            case "week":
                startDate = now.minusWeeks(1);
                break;
            case "3months":
                startDate = now.minusMonths(3);
                break;
            case "6months":
                startDate = now.minusMonths(6);
                break;
            case "month":
            default:
                startDate = now.minusMonths(1);
                break;
        }

        // ⚠️ Make sure SaleRepository has this method:
        // List<Sale> findSalesForReport(String ownerId, LocalDateTime startDate, LocalDateTime endDate);
        return saleRepository.findSalesForReport(ownerId, startDate, now);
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
            summary.put("averageTransactionValue", (double) sales.stream()
                .map(Sale::getSalePrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .divide(BigDecimal.valueOf(Math.max(sales.size(), 1)))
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

    // ==================== PDF GENERATION ====================

    private byte[] generatePDF(List<Sale> sales, ReportIntent intent) throws DocumentException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4, 36, 36, 36, 36);
        PdfWriter.getInstance(document, baos);

        document.open();

        // Title
        Font titleFont = new Font(Font.FontFamily.HELVETICA, 20, Font.BOLD);
        Paragraph title = new Paragraph("Sales Report", titleFont);
        title.setAlignment(Element.ALIGN_CENTER);
        document.add(title);

        // Meta info
        Font metaFont = new Font(Font.FontFamily.HELVETICA, 10, Font.ITALIC);
        Paragraph meta = new Paragraph(
            "Generated: " + LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd-MMM-yyyy HH:mm")) +
            " | Timeframe: " + intent.timeframe +
            " | Type: " + intent.reportType,
            metaFont
        );
        meta.setAlignment(Element.ALIGN_CENTER);
        document.add(meta);
        document.add(new Paragraph("\n"));

        // Summary Table
        PdfPTable summaryTable = new PdfPTable(4);
        summaryTable.setWidthPercentage(100);
        summaryTable.setSpacingBefore(10f);

        addHeaderCell(summaryTable, "Total Sales");
        addHeaderCell(summaryTable, "Total Qty");
        addHeaderCell(summaryTable, "Transactions");
        addHeaderCell(summaryTable, "Avg/Transaction");

        BigDecimal totalSales = sales.stream()
            .map(Sale::getSalePrice)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        int totalQty = sales.stream().mapToInt(Sale::getQuantitySold).sum();
        
        double avgTransaction = totalSales.doubleValue() / Math.max(sales.size(), 1);

        summaryTable.addCell(new PdfPCell(new Phrase(String.format("₹%.2f", totalSales.doubleValue()))));
        summaryTable.addCell(new PdfPCell(new Phrase(String.valueOf(totalQty))));
        summaryTable.addCell(new PdfPCell(new Phrase(String.valueOf(sales.size()))));
        summaryTable.addCell(new PdfPCell(new Phrase(String.format("₹%.2f", avgTransaction))));

        document.add(summaryTable);
        document.add(new Paragraph("\n"));

        // Details Table
        PdfPTable detailsTable = new PdfPTable(5);
        detailsTable.setWidthPercentage(100);
        detailsTable.setSpacingBefore(10f);

        addHeaderCell(detailsTable, "Date");
        addHeaderCell(detailsTable, "Product");
        addHeaderCell(detailsTable, "Qty");
        addHeaderCell(detailsTable, "Price");
        addHeaderCell(detailsTable, "Total");

        // ⚠️ If Sale has a getProduct() method, use s.getProduct().getName()
        // Otherwise, use s.getProductName() or whatever field you have
        for (Sale sale : sales) {
            detailsTable.addCell(new PdfPCell(new Phrase(
                sale.getSaleDate().format(DateTimeFormatter.ofPattern("dd-MMM-yyyy"))
            )));
            detailsTable.addCell(new PdfPCell(new Phrase(sale.getProduct().getName())));
            detailsTable.addCell(new PdfPCell(new Phrase(String.valueOf(sale.getQuantitySold()))));
            detailsTable.addCell(new PdfPCell(new Phrase(String.format("₹%.2f", 
                sale.getSalePrice().divide(BigDecimal.valueOf(sale.getQuantitySold())).doubleValue()))));
            detailsTable.addCell(new PdfPCell(new Phrase(String.format("₹%.2f", 
                sale.getSalePrice().doubleValue()))));
        }

        document.add(detailsTable);
        document.close();

        return baos.toByteArray();
    }

    private void addHeaderCell(PdfPTable table, String text) {
        PdfPCell cell = new PdfPCell(new Phrase(text));
        cell.setBackgroundColor(new BaseColor(52, 73, 94));
        cell.getPhrase().getFont().setColor(BaseColor.WHITE);
        cell.getPhrase().getFont().setStyle(Font.BOLD);
        table.addCell(cell);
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
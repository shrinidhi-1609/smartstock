package com.smartstock.inventory.controller;

import com.smartstock.inventory.entity.Category;
import com.smartstock.inventory.entity.Product;
import com.smartstock.inventory.entity.Supplier;
import com.smartstock.inventory.repository.ProductRepository;
import com.smartstock.inventory.repository.SupplierRepository;
import com.smartstock.inventory.service.CategoryMatcherService;
import com.smartstock.inventory.service.GeminiColumnMapperService;
import org.apache.poi.ss.usermodel.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.math.BigDecimal;
import java.util.*;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "http://localhost:3000")
public class BulkUploadController {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private SupplierRepository supplierRepository;

    // 🔑 NEW: AI-based column mapper — user எந்த column order/name கொடுத்தாலும் detect pண்ணும்
    @Autowired
    private GeminiColumnMapperService geminiColumnMapperService;

    // 🔑 NEW: category fuzzy-match + auto-create — CategoryRepository idha மூலமா அணுகுறோம்
    @Autowired
    private CategoryMatcherService categoryMatcherService;

    // Fixed fallback order — Gemini mapping fail aana idha use pண்றோம் (old behaviour)
    private static final List<String> DEFAULT_ORDER = List.of(
            "productName", "description", "price", "currentStock",
            "reorderLevel", "businessType", "categoryName", "supplierName", "branchName"
    );

    @PostMapping("/bulk-upload")
    public ResponseEntity<?> bulkUpload(
            @RequestParam("file") MultipartFile file,
            @RequestParam("ownerId") Long ownerId) {

        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "File is empty"));
        }

        String filename = file.getOriginalFilename();
        boolean isCsv = filename != null && filename.toLowerCase().endsWith(".csv");

        List<Map<String, Object>> errors = new ArrayList<>();
        int successCount = 0;
        int totalRows = 0;

        try {
            List<String[]> rows;

            if (isCsv) {
                rows = readCsv(file.getInputStream());
            } else {
                rows = readExcel(file.getInputStream());
            }

            if (rows.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "File has no data rows"));
            }

            String[] headerRow = rows.get(0);

            // 🔑 Gemini-கிட்ட header row-a அனுப்பி, ஒவ்வொரு column எந்த field-ஆ irukku nu kேட்குறோம்.
            // Fail aana DEFAULT_ORDER-ku fallback pண்றோம்.
            List<String> columnMapping = geminiColumnMapperService.mapColumns(headerRow);
            boolean usingAiMapping = columnMapping != null;
            if (!usingAiMapping) {
                columnMapping = buildFallbackMapping(headerRow.length);
            }

            Map<String, Integer> fieldIndex = new HashMap<>();
            for (int i = 0; i < columnMapping.size(); i++) {
                String field = columnMapping.get(i);
                if (!"ignore".equals(field)) {
                    fieldIndex.putIfAbsent(field, i);
                }
            }

            for (int i = 1; i < rows.size(); i++) {
                String[] row = rows.get(i);
                totalRows++;
                int excelRowNum = i + 1;

                try {
                    String productName = getVal(row, fieldIndex.get("productName"));
                    if (isBlank(productName)) {
                        errors.add(Map.of("row", excelRowNum, "reason", "Product name is missing"));
                        continue;
                    }
                    productName = productName.trim();

                    String description = safe(getVal(row, fieldIndex.get("description")));

                    String priceRaw = getVal(row, fieldIndex.get("price"));
                    BigDecimal price;
                    try {
                        price = !isBlank(priceRaw) ? new BigDecimal(priceRaw.trim()) : BigDecimal.ZERO;
                    } catch (NumberFormatException nfe) {
                        errors.add(Map.of("row", excelRowNum, "reason", "Invalid price value"));
                        continue;
                    }

                    if (price.compareTo(BigDecimal.ZERO) <= 0) {
                        errors.add(Map.of("row", excelRowNum, "reason", "Price must be greater than 0"));
                        continue;
                    }

                    String stockRaw = getVal(row, fieldIndex.get("currentStock"));
                    String reorderRaw = getVal(row, fieldIndex.get("reorderLevel"));
                    int currentStock = !isBlank(stockRaw) ? (int) Double.parseDouble(stockRaw.trim()) : 0;
                    int reorderLevel = !isBlank(reorderRaw) ? (int) Double.parseDouble(reorderRaw.trim()) : 0;

                    String businessTypeRaw = getVal(row, fieldIndex.get("businessType"));
                    String businessType = !isBlank(businessTypeRaw) ? businessTypeRaw.trim().toLowerCase() : "supermarket";

                    String categoryName = safe(getVal(row, fieldIndex.get("categoryName")));
                    String supplierName = safe(getVal(row, fieldIndex.get("supplierName")));
                    String branchName = safe(getVal(row, fieldIndex.get("branchName")));

                    // 🔑 CHANGED: exact match இல்லாம போனா skip பண்ணாம — fuzzy match
                    // பண்ணி closest category-ku assign பண்ணுறோம், இல்லன்னா auto-create.
                    Category category = null;
                    if (!categoryName.isEmpty()) {
                        category = categoryMatcherService.resolveCategory(categoryName, businessType);
                    }

                    Supplier supplier = null;
                    if (!supplierName.isEmpty()) {
                        supplier = supplierRepository.findBySupplierNameIgnoreCase(supplierName).orElse(null);
                    }

                    Product product = new Product();
                    product.setProductName(productName);
                    product.setDescription(description);
                    product.setPrice(price);
                    product.setCurrentStock(currentStock);
                    product.setReorderLevel(reorderLevel);
                    product.setBusinessType(businessType);
                    product.setCategory(category);
                    product.setSupplier(supplier);
                    product.setOwnerId(ownerId);
                    if (!branchName.isEmpty()) {
                        product.setBranchName(branchName);
                    }

                    productRepository.save(product);
                    successCount++;

                } catch (NumberFormatException nfe) {
                    errors.add(Map.of("row", excelRowNum, "reason", "Invalid number format (stock/reorder level)"));
                } catch (Exception rowEx) {
                    errors.add(Map.of("row", excelRowNum, "reason", String.valueOf(rowEx.getMessage())));
                }
            }

            Map<String, Object> response = new HashMap<>();
            response.put("totalRows", totalRows);
            response.put("successCount", successCount);
            response.put("failedCount", errors.size());
            response.put("errors", errors);
            response.put("aiMappingUsed", usingAiMapping);
            response.put("detectedColumns", fieldIndex);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("message", "Failed to process file: " + e.getMessage()));
        }
    }

    private String getVal(String[] row, Integer idx) {
        if (idx == null || idx >= row.length) return "";
        return row[idx] == null ? "" : row[idx];
    }

    private List<String> buildFallbackMapping(int columnCount) {
        List<String> mapping = new ArrayList<>();
        for (int i = 0; i < columnCount; i++) {
            mapping.add(i < DEFAULT_ORDER.size() ? DEFAULT_ORDER.get(i) : "ignore");
        }
        return mapping;
    }

    private List<String[]> readExcel(InputStream is) throws Exception {
        List<String[]> data = new ArrayList<>();
        Workbook workbook = WorkbookFactory.create(is);
        Sheet sheet = workbook.getSheetAt(0);
        DataFormatter formatter = new DataFormatter();

        for (Row row : sheet) {
            int lastCol = row.getLastCellNum();
            if (lastCol < 0) continue;
            String[] values = new String[lastCol];
            boolean allBlank = true;
            for (int c = 0; c < lastCol; c++) {
                Cell cell = row.getCell(c);
                String val = cell != null ? formatter.formatCellValue(cell) : "";
                values[c] = val;
                if (!val.trim().isEmpty()) allBlank = false;
            }
            if (!allBlank) data.add(values);
        }
        workbook.close();
        return data;
    }

    private List<String[]> readCsv(InputStream is) throws Exception {
        List<String[]> data = new ArrayList<>();
        try (java.io.BufferedReader reader = new java.io.BufferedReader(new java.io.InputStreamReader(is))) {
            String line;
            while ((line = reader.readLine()) != null) {
                if (line.trim().isEmpty()) continue;
                data.add(line.split(",", -1));
            }
        }
        return data;
    }

    private boolean isBlank(String s) {
        return s == null || s.trim().isEmpty();
    }

    private String safe(String s) {
        return s == null ? "" : s.trim();
    }
}
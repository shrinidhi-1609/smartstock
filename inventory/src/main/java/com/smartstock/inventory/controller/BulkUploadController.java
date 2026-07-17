package com.smartstock.inventory.controller;

import com.smartstock.inventory.entity.Category;
import com.smartstock.inventory.entity.Product;
import com.smartstock.inventory.entity.Supplier;
import com.smartstock.inventory.repository.CategoryRepository;
import com.smartstock.inventory.repository.ProductRepository;
import com.smartstock.inventory.repository.SupplierRepository;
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
    private CategoryRepository categoryRepository;

    @Autowired
    private SupplierRepository supplierRepository;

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

            // First row = headers, ignore panniduvom.
            // Expected column order:
            // productName, description, price, currentStock, reorderLevel, businessType, categoryName, supplierName, branchName
            for (int i = 1; i < rows.size(); i++) {
                String[] row = rows.get(i);
                totalRows++;
                int excelRowNum = i + 1; // human-readable row number (header = row 1)

                try {
                    if (row.length < 3 || isBlank(row[0])) {
                        errors.add(Map.of("row", excelRowNum, "reason", "Product name is missing"));
                        continue;
                    }

                    String productName = row[0].trim();
                    String description = row.length > 1 ? safe(row[1]) : "";

                    BigDecimal price;
                    try {
                        price = row.length > 2 && !isBlank(row[2])
                                ? new BigDecimal(row[2].trim())
                                : BigDecimal.ZERO;
                    } catch (NumberFormatException nfe) {
                        errors.add(Map.of("row", excelRowNum, "reason", "Invalid price value"));
                        continue;
                    }

                    if (price.compareTo(BigDecimal.ZERO) <= 0) {
                        errors.add(Map.of("row", excelRowNum, "reason", "Price must be greater than 0"));
                        continue;
                    }

                    int currentStock = row.length > 3 && !isBlank(row[3]) ? (int) Double.parseDouble(row[3].trim()) : 0;
                    int reorderLevel = row.length > 4 && !isBlank(row[4]) ? (int) Double.parseDouble(row[4].trim()) : 0;
                    String businessType = row.length > 5 && !isBlank(row[5]) ? row[5].trim().toLowerCase() : "supermarket";
                    String categoryName = row.length > 6 ? safe(row[6]) : "";
                    String supplierName = row.length > 7 ? safe(row[7]) : "";
                    String branchName = row.length > 8 ? safe(row[8]) : "";

                    Category category = null;
                    if (!categoryName.isEmpty()) {
                        category = categoryRepository.findByCategoryNameIgnoreCase(categoryName).orElse(null);
                        if (category == null) {
                            errors.add(Map.of("row", excelRowNum, "reason", "Category not found: " + categoryName));
                            continue;
                        }
                    }

                    Supplier supplier = null;
                    if (!supplierName.isEmpty()) {
                        supplier = supplierRepository.findBySupplierNameIgnoreCase(supplierName).orElse(null);
                        // supplier not found ஆனா error illa, null ஆ save pண்ணலாம்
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

        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("message", "Failed to process file: " + e.getMessage()));
        }

        Map<String, Object> response = new HashMap<>();
        response.put("totalRows", totalRows);
        response.put("successCount", successCount);
        response.put("failedCount", errors.size());
        response.put("errors", errors);

        return ResponseEntity.ok(response);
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
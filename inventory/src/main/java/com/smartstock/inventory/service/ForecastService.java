package com.smartstock.inventory.service;

import com.smartstock.inventory.entity.Sale;
import com.smartstock.inventory.repository.SaleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class ForecastService {

    @Autowired
    private SaleRepository saleRepository;

    public Map<String, Object> forecastProduct(Long productId, int windowSize) {
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusMonths(6);

        // 🔑 FIX: Sale.saleDate is LocalDateTime, so convert LocalDate
        // range to LocalDateTime before querying.
        LocalDateTime startDateTime = startDate.atStartOfDay();
        LocalDateTime endDateTime = endDate.atTime(23, 59, 59);

        List<Sale> sales = saleRepository
            .findByProduct_ProductIdAndSaleDateBetween(productId, startDateTime, endDateTime);

        Map<String, Integer> monthlySales = groupByMonth(sales);
        List<Integer> salesValues = new ArrayList<>(monthlySales.values());

        if (salesValues.size() < windowSize) {
            return buildResult(productId, salesValues, 0, 0, "Insufficient data");
        }

        int basicMA = calculateMA(salesValues, windowSize);
        int trend = calculateTrend(salesValues);
        int adjustedForecast = basicMA + trend;
        double accuracy = calculateAccuracy(salesValues, windowSize);

        return buildResult(productId, salesValues, adjustedForecast, accuracy, "OK");
    }

    private int calculateMA(List<Integer> values, int window) {
        int size = values.size();
        List<Integer> lastN = values.subList(size - window, size);
        int sum = 0;
        for (int v : lastN) sum += v;
        return sum / window;
    }

    private int calculateTrend(List<Integer> values) {
        if (values.size() < 2) return 0;
        int size = values.size();
        int recent = values.get(size - 1);
        int older  = values.get(size - 2);
        return (recent - older) / 2;
    }

    private double calculateAccuracy(List<Integer> values, int window) {
        if (values.size() <= window) return 0.0;
        double totalError = 0;
        int count = 0;
        for (int i = window; i < values.size(); i++) {
            int predicted = calculateMA(values.subList(0, i), window);
            int actual = values.get(i);
            if (actual != 0) {
                double errorPct = Math.abs(actual - predicted) * 100.0 / actual;
                totalError += errorPct;
                count++;
            }
        }
        double avgError = count > 0 ? totalError / count : 0;
        return Math.round((100 - avgError) * 10.0) / 10.0;
    }

    private Map<String, Integer> groupByMonth(List<Sale> sales) {
        Map<String, Integer> monthly = new LinkedHashMap<>();
        for (Sale sale : sales) {
            String key = sale.getSaleDate().getYear() + "-" + sale.getSaleDate().getMonthValue();
            monthly.merge(key, sale.getQuantitySold(), Integer::sum);
        }
        return monthly;
    }

    // ─── UPDATED: businessType/branchName scoped ─────────
    public List<Map<String, Object>> forecastAllProducts(int windowSize, String businessType) {
        // 🔑 FIX: correct repository method name (Product_BusinessType,
        // findByBusinessType illai)
        List<Sale> scopedSales = saleRepository.findByProduct_BusinessType(businessType);

        Set<Long> productIds = new HashSet<>();
        for (Sale s : scopedSales) {
            productIds.add(s.getProduct().getProductId());
        }

        List<Map<String, Object>> results = new ArrayList<>();
        for (Long productId : productIds) {
            results.add(forecastProduct(productId, windowSize));
        }
        return results;
    }

    private Map<String, Object> buildResult(
            Long productId, List<Integer> history,
            int forecast, double accuracy, String status) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("productId",  productId);
        result.put("history",    history);
        result.put("forecast",   forecast);
        result.put("accuracy",   accuracy);
        result.put("trend",      getTrendLabel(history));
        result.put("status",     status);
        return result;
    }

    private String getTrendLabel(List<Integer> values) {
        if (values.size() < 2) return "STABLE";
        int last   = values.get(values.size() - 1);
        int second = values.get(values.size() - 2);
        if (last > second) return "INCREASING";
        if (last < second) return "DECREASING";
        return "STABLE";
    }
}
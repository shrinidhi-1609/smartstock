package com.smartstock.inventory.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.math.BigDecimal;

@Entity
@Table(name = "forecast_data")
public class ForecastData {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "forecast_id")
    private Long forecastId;

    @ManyToOne
    @JoinColumn(name = "product_id")
    private Product product;

    @Column(name = "forecast_date")
    private LocalDate forecastDate;

    @Column(name = "predicted_demand")
    private BigDecimal predictedDemand;

    @Column(name = "actual_demand")
    private BigDecimal actualDemand;

    @Column(name = "confidence_score")
    private BigDecimal confidenceScore;

    public Long getForecastId() { return forecastId; }
    public void setForecastId(Long forecastId) { this.forecastId = forecastId; }

    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }

    public LocalDate getForecastDate() { return forecastDate; }
    public void setForecastDate(LocalDate forecastDate) { this.forecastDate = forecastDate; }

    public BigDecimal getPredictedDemand() { return predictedDemand; }
    public void setPredictedDemand(BigDecimal predictedDemand) { this.predictedDemand = predictedDemand; }

    public BigDecimal getActualDemand() { return actualDemand; }
    public void setActualDemand(BigDecimal actualDemand) { this.actualDemand = actualDemand; }

    public BigDecimal getConfidenceScore() { return confidenceScore; }
    public void setConfidenceScore(BigDecimal confidenceScore) { this.confidenceScore = confidenceScore; }
}
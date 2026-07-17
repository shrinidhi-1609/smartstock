package com.smartstock.inventory.dto;
import java.math.BigDecimal;
import java.util.List;

// Represents a chat command turned into a structured action.
// The frontend shows `confirmationMessage` with Confirm/Cancel buttons,
// then POSTs this same object (unchanged) to /api/ai/action/execute if confirmed.
public class ParsedActionDTO {

    // ADD_STOCK, REDUCE_STOCK, UPDATE_PRICE, ADD_PRODUCT, UNKNOWN
    private String actionType;

    private Long productId;       // resolved product, if a single confident match was found
    private String productName;   // name as understood from the message
    private Integer quantity;     // for ADD_STOCK / REDUCE_STOCK / ADD_PRODUCT initial stock
    private BigDecimal price;     // for UPDATE_PRICE / ADD_PRODUCT
    private String businessType;
    private String branchName;
    private Long ownerId;

    private String confirmationMessage; // shown to the owner before they confirm
    private boolean needsClarification; // true if product name was ambiguous or not found
    private String clarificationMessage;
    private List<String> matchedProductOptions; // if multiple products matched the name

    // ── Getters / Setters ─────────────────────────────────────
    public String getActionType() { return actionType; }
    public void setActionType(String actionType) { this.actionType = actionType; }

    public Long getProductId() { return productId; }
    public void setProductId(Long productId) { this.productId = productId; }

    public String getProductName() { return productName; }
    public void setProductName(String productName) { this.productName = productName; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }

    public String getBusinessType() { return businessType; }
    public void setBusinessType(String businessType) { this.businessType = businessType; }

    public String getBranchName() { return branchName; }
    public void setBranchName(String branchName) { this.branchName = branchName; }

    public Long getOwnerId() { return ownerId; }
    public void setOwnerId(Long ownerId) { this.ownerId = ownerId; }

    public String getConfirmationMessage() { return confirmationMessage; }
    public void setConfirmationMessage(String confirmationMessage) { this.confirmationMessage = confirmationMessage; }

    public boolean isNeedsClarification() { return needsClarification; }
    public void setNeedsClarification(boolean needsClarification) { this.needsClarification = needsClarification; }

    public String getClarificationMessage() { return clarificationMessage; }
    public void setClarificationMessage(String clarificationMessage) { this.clarificationMessage = clarificationMessage; }

    public List<String> getMatchedProductOptions() { return matchedProductOptions; }
    public void setMatchedProductOptions(List<String> matchedProductOptions) { this.matchedProductOptions = matchedProductOptions; }
}
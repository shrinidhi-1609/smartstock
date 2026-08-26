package com.smartstock.inventory.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String fullName;

    @Column(unique = true)
    private String email;

    private String password;

    // 🔑 Phone + OTP login (Admin) fields
    @Column(unique = true)
    private String phone;

    private String otp;

    // 🔑 NEW: email verification gate — registration is only "complete"
    // once the user verifies the OTP sent to their email. Defaults to
    // false so existing/new rows start unverified until proven otherwise.
    private Boolean isVerified = false;

    // ADMIN or STAFF
    private String role;

    // For STAFF users: which Admin (owner) they belong to.
    // For ADMIN users: this stays null, effectiveOwnerId() returns their own id.
    private Long ownerId;

    // Staff-specific assignment fields
    private String assignedBusinessType;
    private String assignedBranchName;

    // Registration / business details
    private String city;
    private String state;
    private String pincode;
    private String country;
    private String companyName;
    private String businessType;
    private Integer numberOfStores;

    @Column(columnDefinition = "TEXT")
    private String businessesJson;

    public User() {
    }

    // ── Getters & Setters ──────────────────────────────

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getOtp() {
        return otp;
    }

    public void setOtp(String otp) {
        this.otp = otp;
    }

    public Boolean getIsVerified() {
        return isVerified;
    }

    public void setIsVerified(Boolean isVerified) {
        this.isVerified = isVerified;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public Long getOwnerId() {
        return ownerId;
    }

    public void setOwnerId(Long ownerId) {
        this.ownerId = ownerId;
    }

    public String getAssignedBusinessType() {
        return assignedBusinessType;
    }

    public void setAssignedBusinessType(String assignedBusinessType) {
        this.assignedBusinessType = assignedBusinessType;
    }

    public String getAssignedBranchName() {
        return assignedBranchName;
    }

    public void setAssignedBranchName(String assignedBranchName) {
        this.assignedBranchName = assignedBranchName;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }

    public String getPincode() {
        return pincode;
    }

    public void setPincode(String pincode) {
        this.pincode = pincode;
    }

    public String getCountry() {
        return country;
    }

    public void setCountry(String country) {
        this.country = country;
    }

    public String getCompanyName() {
        return companyName;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }

    public String getBusinessType() {
        return businessType;
    }

    public void setBusinessType(String businessType) {
        this.businessType = businessType;
    }

    public Integer getNumberOfStores() {
        return numberOfStores;
    }

    public void setNumberOfStores(Integer numberOfStores) {
        this.numberOfStores = numberOfStores;
    }

    public String getBusinessesJson() {
        return businessesJson;
    }

    public void setBusinessesJson(String businessesJson) {
        this.businessesJson = businessesJson;
    }

    // 🔑 Multi-tenancy helper: STAFF ku ownerId irukum (Admin oda id),
    // ADMIN ku ownerId null ah irukum, so andha case-la own id-ஐயே owner ah treat pண்றோம்.
    @Transient
    public Long getEffectiveOwnerId() {
        if ("STAFF".equalsIgnoreCase(role) && ownerId != null) {
            return ownerId;
        }
        return id;
    }
}
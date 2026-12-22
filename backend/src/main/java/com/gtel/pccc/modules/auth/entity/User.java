package com.gtel.pccc.modules.auth.entity;

import com.gtel.pccc.common.enums.UserAccountStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

/**
 * JPA entity mapped to table `users` (HKDN_ERD 2.3).
 */
@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "username", nullable = false, unique = true, length = 100)
    private String username;

    @Column(name = "email", nullable = false, unique = true, length = 150)
    private String email;

    @Column(name = "password_hash", nullable = false, length = 255)
    private String passwordHash;

    @Column(name = "full_name", nullable = false, length = 150)
    private String fullName;

    @Column(name = "phone", length = 20)
    private String phone;

    @Column(name = "staff_code", length = 50)
    private String staffCode;

    @Column(name = "rank_title", length = 100)
    private String rankTitle;

    @Column(name = "organization_id")
    private Long organizationId;

    @Column(name = "assigned_area_id")
    private Long assignedAreaId;

    @Enumerated(EnumType.STRING)
    @Column(name = "account_status", nullable = false, length = 20)
    private UserAccountStatus accountStatus = UserAccountStatus.ACTIVE;

    @Column(name = "lock_reason", length = 500)
    private String lockReason;

    @Column(name = "last_login_at")
    private LocalDateTime lastLoginAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    protected User() {
    }

    public User(
            Long id,
            String username,
            String email,
            String passwordHash,
            String fullName,
            String phone,
            String staffCode,
            String rankTitle,
            Long organizationId,
            Long assignedAreaId,
            UserAccountStatus accountStatus,
            String lockReason,
            LocalDateTime lastLoginAt
    ) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.passwordHash = passwordHash;
        this.fullName = fullName;
        this.phone = phone;
        this.staffCode = staffCode;
        this.rankTitle = rankTitle;
        this.organizationId = organizationId;
        this.assignedAreaId = assignedAreaId;
        this.accountStatus = accountStatus != null ? accountStatus : UserAccountStatus.ACTIVE;
        this.lockReason = lockReason;
        this.lastLoginAt = lastLoginAt;
    }

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        if (this.createdAt == null) {
            this.createdAt = now;
        }
        this.updatedAt = now;
        if (this.accountStatus == null) {
            this.accountStatus = UserAccountStatus.ACTIVE;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public boolean isLocked() {
        return this.accountStatus == UserAccountStatus.LOCKED;
    }

    public boolean isActive() {
        return this.accountStatus == UserAccountStatus.ACTIVE;
    }

    public Long getId() {
        return id;
    }

    public String getUsername() {
        return username;
    }

    public String getEmail() {
        return email;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public String getFullName() {
        return fullName;
    }

    public String getPhone() {
        return phone;
    }

    public String getStaffCode() {
        return staffCode;
    }

    public String getRankTitle() {
        return rankTitle;
    }

    public Long getOrganizationId() {
        return organizationId;
    }

    public Long getAssignedAreaId() {
        return assignedAreaId;
    }

    public UserAccountStatus getAccountStatus() {
        return accountStatus;
    }

    public String getLockReason() {
        return lockReason;
    }

    public LocalDateTime getLastLoginAt() {
        return lastLoginAt;
    }

    public void setLastLoginAt(LocalDateTime lastLoginAt) {
        this.lastLoginAt = lastLoginAt;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}

package com.gtel.pccc.auth.entity;

import com.gtel.pccc.common.enums.UserAccountStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * JPA entity mapped to the {@code users} table defined in V2 Flyway migration.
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
    @Column(name = "account_status", nullable = false, length = 6)
    private UserAccountStatus accountStatus = UserAccountStatus.ACTIVE;

    @Column(name = "lock_reason", length = 500)
    private String lockReason;

    @Column(name = "last_login_at")
    private Instant lastLoginAt;

    @Column(name = "created_at", nullable = false, insertable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false, insertable = false, updatable = false)
    private Instant updatedAt;

    protected User() {
    }

    public boolean isLocked() {
        return accountStatus == UserAccountStatus.LOCKED;
    }

    public boolean isActive() {
        return accountStatus == UserAccountStatus.ACTIVE;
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

    public Instant getLastLoginAt() {
        return lastLoginAt;
    }

    public void setLastLoginAt(Instant lastLoginAt) {
        this.lastLoginAt = lastLoginAt;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}

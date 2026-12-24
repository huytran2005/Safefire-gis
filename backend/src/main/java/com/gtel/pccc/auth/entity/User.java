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

@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 100)
    private String username;

    @Column(nullable = false, unique = true, length = 150)
    private String email;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Column(name = "full_name", nullable = false, length = 150)
    private String fullName;

    @Column(name = "organization_id")
    private Long organizationId;

    @Column(name = "assigned_area_id")
    private Long assignedAreaId;

    @Enumerated(EnumType.STRING)
    @Column(name = "account_status", nullable = false, length = 6)
    private UserAccountStatus accountStatus;

    @Column(name = "last_login_at")
    private Instant lastLoginAt;

    protected User() {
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

    public Long getOrganizationId() {
        return organizationId;
    }

    public Long getAssignedAreaId() {
        return assignedAreaId;
    }

    public boolean isLocked() {
        return accountStatus == UserAccountStatus.LOCKED;
    }

    public void setLastLoginAt(Instant lastLoginAt) {
        this.lastLoginAt = lastLoginAt;
    }
}

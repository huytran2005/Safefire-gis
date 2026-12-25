package com.gtel.pccc.rbac.entity;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.Table;

@Entity
@Table(name = "role_permissions")
public class RolePermission {

    @EmbeddedId
    private RolePermissionId id;

    @MapsId("roleId")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "role_id", nullable = false)
    private Role role;

    @MapsId("permissionId")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "permission_id", nullable = false)
    private Permission permission;

    @Column(name = "can_view", nullable = false)
    private boolean canView = false;

    @Column(name = "can_create", nullable = false)
    private boolean canCreate = false;

    @Column(name = "can_update", nullable = false)
    private boolean canUpdate = false;

    @Column(name = "can_delete", nullable = false)
    private boolean canDelete = false;

    @Column(name = "can_approve", nullable = false)
    private boolean canApprove = false;

    @Column(name = "can_export", nullable = false)
    private boolean canExport = false;

    protected RolePermission() {
    }

    public RolePermission(
            Role role,
            Permission permission,
            boolean canView,
            boolean canCreate,
            boolean canUpdate,
            boolean canDelete,
            boolean canApprove,
            boolean canExport
    ) {
        this.role = role;
        this.permission = permission;

        this.id = new RolePermissionId(
                role.getId(),
                permission.getId()
        );

        this.canView = canView;
        this.canCreate = canCreate;
        this.canUpdate = canUpdate;
        this.canDelete = canDelete;
        this.canApprove = canApprove;
        this.canExport = canExport;
    }

    public RolePermissionId getId() {
        return id;
    }

    public Role getRole() {
        return role;
    }

    public Permission getPermission() {
        return permission;
    }

    public boolean isCanView() {
        return canView;
    }

    public boolean isCanCreate() {
        return canCreate;
    }

    public boolean isCanUpdate() {
        return canUpdate;
    }

    public boolean isCanDelete() {
        return canDelete;
    }

    public boolean isCanApprove() {
        return canApprove;
    }

    public boolean isCanExport() {
        return canExport;
    }
}
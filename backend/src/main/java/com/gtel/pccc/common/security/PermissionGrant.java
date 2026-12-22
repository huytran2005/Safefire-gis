package com.gtel.pccc.common.security;

/**
 * Aggregated RBAC permission flags for a single permission code (role_permissions).
 */
public record PermissionGrant(
        String code,
        String moduleName,
        boolean canView,
        boolean canCreate,
        boolean canUpdate,
        boolean canDelete,
        boolean canApprove,
        boolean canExport
) {
    public boolean allows(PermissionAction action) {
        if (action == null) {
            return false;
        }
        return switch (action) {
            case VIEW -> canView;
            case CREATE -> canCreate;
            case UPDATE -> canUpdate;
            case DELETE -> canDelete;
            case APPROVE -> canApprove;
            case EXPORT -> canExport;
        };
    }

    public PermissionGrant merge(PermissionGrant other) {
        return new PermissionGrant(
                this.code,
                this.moduleName != null ? this.moduleName : other.moduleName,
                this.canView || other.canView,
                this.canCreate || other.canCreate,
                this.canUpdate || other.canUpdate,
                this.canDelete || other.canDelete,
                this.canApprove || other.canApprove,
                this.canExport || other.canExport
        );
    }
}

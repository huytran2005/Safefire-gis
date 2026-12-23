package com.gtel.pccc.common.security;

/**
 * Immutable permission flags for a single module ({@code permissions.code})
 * aggregated from a user's assigned roles in {@code role_permissions}.
 */
public record PermissionGrant(
        boolean canView,
        boolean canCreate,
        boolean canUpdate,
        boolean canDelete,
        boolean canApprove,
        boolean canExport
) {
    public static final PermissionGrant NONE = new PermissionGrant(false, false, false, false, false, false);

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

    /**
     * Merges two grants using logical OR so users with multiple roles receive the union of privileges.
     */
    public PermissionGrant merge(PermissionGrant other) {
        if (other == null) {
            return this;
        }
        return new PermissionGrant(
                this.canView || other.canView,
                this.canCreate || other.canCreate,
                this.canUpdate || other.canUpdate,
                this.canDelete || other.canDelete,
                this.canApprove || other.canApprove,
                this.canExport || other.canExport
        );
    }
}

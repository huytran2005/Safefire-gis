package com.gtel.pccc.common.security;

/**
 * Six RBAC operation flags defined in role_permissions (HKDN_ERD 2.7).
 */
public enum PermissionAction {
    VIEW,
    CREATE,
    UPDATE,
    DELETE,
    APPROVE,
    EXPORT
}

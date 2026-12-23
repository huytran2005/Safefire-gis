package com.gtel.pccc.auth.repository;

/**
 * Read-only projection of joined {@code permissions} and {@code role_permissions} rows.
 */
public interface UserPermissionProjection {
    String getPermissionCode();
    boolean getCanView();
    boolean getCanCreate();
    boolean getCanUpdate();
    boolean getCanDelete();
    boolean getCanApprove();
    boolean getCanExport();
}

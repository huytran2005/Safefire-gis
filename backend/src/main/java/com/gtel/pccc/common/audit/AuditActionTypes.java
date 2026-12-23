package com.gtel.pccc.common.audit;

/**
 * Standard {@code audit_logs.action_type} constants shared across Auth and domain modules.
 */
public final class AuditActionTypes {

    private AuditActionTypes() {
    }

    public static final String LOGIN_SUCCESS = "LOGIN_SUCCESS";
    public static final String LOGIN_FAILED = "LOGIN_FAILED";
    public static final String LOGOUT = "LOGOUT";
    public static final String TOKEN_REFRESH = "TOKEN_REFRESH";

    public static final String CREATE = "CREATE";
    public static final String UPDATE = "UPDATE";
    public static final String DELETE = "DELETE";
    public static final String APPROVE = "APPROVE";
    public static final String REJECT = "REJECT";
}

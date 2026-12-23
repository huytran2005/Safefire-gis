package com.gtel.pccc.auth.util;

import jakarta.servlet.http.HttpServletRequest;

/**
 * Extracts the originating client IP address (IPv4/IPv6, max 45 chars) for audit logging.
 */
public final class ClientIpResolver {

    private static final int MAX_IP_LENGTH = 45;

    private ClientIpResolver() {
    }

    public static String resolve(HttpServletRequest request) {
        if (request == null) {
            return null;
        }
        String ip = firstHeaderValue(request.getHeader("X-Forwarded-For"));
        if (ip == null) {
            ip = firstHeaderValue(request.getHeader("X-Real-IP"));
        }
        if (ip == null) {
            ip = request.getRemoteAddr();
        }
        if (ip == null || ip.isBlank()) {
            return null;
        }
        String trimmed = ip.trim();
        return trimmed.length() <= MAX_IP_LENGTH ? trimmed : trimmed.substring(0, MAX_IP_LENGTH);
    }

    private static String firstHeaderValue(String header) {
        if (header == null || header.isBlank()) {
            return null;
        }
        int commaIdx = header.indexOf(',');
        String first = commaIdx >= 0 ? header.substring(0, commaIdx) : header;
        String trimmed = first.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}

package com.gtel.pccc.auth.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.Timestamp;
import java.time.Instant;

@Repository
public class TokenRevocationRepository {
    private final JdbcTemplate jdbc;

    public TokenRevocationRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    /** Returns true only for the first request that consumes this token. */
    public boolean revoke(String tokenId, Instant expiresAt) {
        jdbc.update("DELETE FROM revoked_tokens WHERE expires_at <= CURRENT_TIMESTAMP");
        return jdbc.update("""
                INSERT INTO revoked_tokens (token_id, expires_at) VALUES (?, ?)
                ON CONFLICT (token_id) DO NOTHING
                """, tokenId, Timestamp.from(expiresAt)) == 1;
    }

    public boolean isRevoked(String tokenId) {
        return Boolean.TRUE.equals(jdbc.queryForObject("""
                SELECT EXISTS (
                    SELECT 1 FROM revoked_tokens
                    WHERE token_id = ? AND expires_at > CURRENT_TIMESTAMP
                )
                """, Boolean.class, tokenId));
    }
}

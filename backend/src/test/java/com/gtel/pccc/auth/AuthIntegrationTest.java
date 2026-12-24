package com.gtel.pccc.auth;

import com.gtel.pccc.auth.dto.LoginResponse;
import com.gtel.pccc.auth.dto.RefreshTokenRequest;
import com.gtel.pccc.auth.repository.TokenRevocationRepository;
import com.gtel.pccc.auth.service.AuthService;
import com.gtel.pccc.auth.service.JwtService;
import com.gtel.pccc.common.exception.BusinessException;
import com.gtel.pccc.common.exception.ErrorCode;
import io.zonky.test.db.postgres.embedded.EmbeddedPostgres;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Bean;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.ObjectMapper;

import javax.sql.DataSource;
import java.io.IOException;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Callable;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

import static com.gtel.pccc.auth.service.JwtService.TokenType.ACCESS;
import static com.gtel.pccc.auth.service.JwtService.TokenType.REFRESH;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {
        "app.jwt.secret=test-secret-for-auth-tests-at-least-32-bytes",
        "spring.flyway.enabled=false"
})
@AutoConfigureMockMvc
class AuthIntegrationTest {
    @Autowired MockMvc http;
    @Autowired ObjectMapper mapper;
    @Autowired JdbcTemplate jdbc;
    @Autowired DataSource dataSource;
    @Autowired PasswordEncoder passwords;
    @Autowired AuthService auth;
    @Autowired TokenRevocationRepository revocations;
    @MockitoSpyBean JwtService jwt;

    @BeforeEach
    void seedUser() {
        jdbc.execute("TRUNCATE users, roles, user_roles, revoked_tokens RESTART IDENTITY CASCADE");
        jdbc.update("""
                INSERT INTO users (username, email, password_hash, full_name, organization_id, assigned_area_id)
                VALUES ('admin_demo', 'admin@safefire.dev', ?, 'Demo Admin', 1, 2)
                """, passwords.encode("admin123@"));
        jdbc.update("INSERT INTO roles (code) VALUES ('ADMIN'), ('LEADER')");
        jdbc.update("INSERT INTO user_roles VALUES (1, 1)");
    }

    @Test
    void loginReturnsProfileAndPersistsLastLogin() throws Exception {
        http.perform(post("/api/v1/auth/login").contentType("application/json").content(mapper.writeValueAsString(
                        Map.of("usernameOrEmail", " ADMIN@SAFEFIRE.DEV ", "password", "admin123@"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.user.roles[0]").value("ADMIN"))
                .andExpect(jsonPath("$.data.user.organizationId").value(1))
                .andExpect(jsonPath("$.data.user.passwordHash").doesNotExist())
                .andExpect(jsonPath("$.data.user.permissions").doesNotExist());
        assertThat(jdbc.queryForObject("SELECT last_login_at FROM users WHERE id = 1", Instant.class)).isNotNull();
    }

    @Test
    void healthIsPublicAndMeRequiresAccessToken() throws Exception {
        http.perform(get("/api/v1/health")).andExpect(status().isOk());
        http.perform(get("/api/v1/auth/me")).andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
        LoginResponse session = login();
        http.perform(get("/api/v1/auth/me").header("Authorization", "bearer " + session.accessToken()))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.username").value("admin_demo"));
    }

    @Test
    void wrongCredentialsAndBlankInputReturnExpectedErrors() throws Exception {
        http.perform(post("/api/v1/auth/login").contentType("application/json").content(
                        "{\"usernameOrEmail\":\"admin_demo\",\"password\":\"wrong\"}"))
                .andExpect(status().isUnauthorized()).andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"));
        http.perform(post("/api/v1/auth/login").contentType("application/json").content(
                        "{\"usernameOrEmail\":\" \",\"password\":\"\"}"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
        http.perform(post("/api/v1/auth/refresh").contentType("application/json").content("{\"refreshToken\":\"\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void refreshRotatesAndRejectsOldTokenAndWrongTokenTypes() throws Exception {
        LoginResponse session = login();
        LoginResponse next = refresh(session.refreshToken());
        assertThat(next.refreshToken()).isNotEqualTo(session.refreshToken());
        assertThat(next.accessToken()).isNotEqualTo(session.accessToken());
        http.perform(post("/api/v1/auth/refresh").contentType("application/json").content(mapper.writeValueAsString(
                        Map.of("refreshToken", session.refreshToken()))))
                .andExpect(status().isUnauthorized()).andExpect(jsonPath("$.code").value("TOKEN_INVALID"));
        http.perform(post("/api/v1/auth/refresh").contentType("application/json").content(mapper.writeValueAsString(
                        Map.of("refreshToken", session.accessToken()))))
                .andExpect(status().isUnauthorized());
        http.perform(get("/api/v1/auth/me").header("Authorization", "Bearer " + next.refreshToken()))
                .andExpect(status().isUnauthorized()).andExpect(jsonPath("$.code").value("TOKEN_INVALID"));
    }

    @Test
    void logoutPersistsBothRevocationsAcrossRepositoryInstances() throws Exception {
        LoginResponse session = login();
        http.perform(post("/api/v1/auth/logout").header("Authorization", "Bearer " + session.accessToken())
                        .contentType("application/json").content(mapper.writeValueAsString(
                                Map.of("refreshToken", session.refreshToken()))))
                .andExpect(status().isOk());
        http.perform(get("/api/v1/auth/me").header("Authorization", "Bearer " + session.accessToken()))
                .andExpect(status().isUnauthorized()).andExpect(jsonPath("$.code").value("TOKEN_INVALID"));
        http.perform(post("/api/v1/auth/refresh").contentType("application/json").content(mapper.writeValueAsString(
                        Map.of("refreshToken", session.refreshToken()))))
                .andExpect(status().isUnauthorized());
        var anotherInstance = new TokenRevocationRepository(new JdbcTemplate(dataSource));
        assertThat(anotherInstance.isRevoked(jwt.parse(session.accessToken(), ACCESS).tokenId())).isTrue();
        assertThat(anotherInstance.isRevoked(jwt.parse(session.refreshToken(), REFRESH).tokenId())).isTrue();
    }

    @Test
    void logoutWithoutBodyStillRevokesAccessToken() throws Exception {
        LoginResponse session = login();
        http.perform(post("/api/v1/auth/logout").header("Authorization", "Bearer " + session.accessToken()))
                .andExpect(status().isOk());
        http.perform(get("/api/v1/auth/me").header("Authorization", "Bearer " + session.accessToken()))
                .andExpect(status().isUnauthorized());
        assertThat(refresh(session.refreshToken()).accessToken()).isNotBlank();
    }

    @Test
    void accountLockTakesEffectForExistingTokensAndNewLogins() throws Exception {
        LoginResponse session = login();
        jdbc.update("UPDATE users SET account_status = 'LOCKED' WHERE id = 1");
        http.perform(get("/api/v1/auth/me").header("Authorization", "Bearer " + session.accessToken()))
                .andExpect(status().isForbidden()).andExpect(jsonPath("$.code").value("ACCOUNT_LOCKED"));
        http.perform(post("/api/v1/auth/refresh").contentType("application/json").content(mapper.writeValueAsString(
                        Map.of("refreshToken", session.refreshToken()))))
                .andExpect(status().isForbidden());
        http.perform(post("/api/v1/auth/login").contentType("application/json").content(
                        "{\"usernameOrEmail\":\"admin_demo\",\"password\":\"admin123@\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void rolesAreLoadedFromDatabaseForEveryRequest() throws Exception {
        LoginResponse session = login();
        jdbc.update("DELETE FROM user_roles WHERE user_id = 1");
        jdbc.update("INSERT INTO user_roles VALUES (1, 2)");
        http.perform(get("/api/v1/auth/me").header("Authorization", "Bearer " + session.accessToken()))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.roles[0]").value("LEADER"));
    }

    @Test
    void concurrentRefreshHasExactlyOneWinner() throws Exception {
        String token = login().refreshToken();
        CyclicBarrier startTogether = new CyclicBarrier(2);
        Callable<Boolean> rotate = () -> {
            startTogether.await(5, TimeUnit.SECONDS);
            try {
                auth.refresh(new RefreshTokenRequest(token));
                return true;
            } catch (BusinessException ex) {
                assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.TOKEN_INVALID);
                return false;
            }
        };
        var executor = Executors.newFixedThreadPool(2);
        try {
            var results = executor.invokeAll(List.of(rotate, rotate), 10, TimeUnit.SECONDS);
            assertThat(List.of(results.get(0).get(), results.get(1).get())).containsExactlyInAnyOrder(true, false);
        } finally {
            executor.shutdownNow();
        }
    }

    @Test
    void tokenIssuanceFailureRollsBackRefreshConsumption() throws Exception {
        String refresh = login().refreshToken();
        doThrow(new IllegalStateException("issuer unavailable")).when(jwt).generate(anyLong(), eq(ACCESS));
        assertThatThrownBy(() -> auth.refresh(new RefreshTokenRequest(refresh)))
                .isInstanceOf(IllegalStateException.class);
        assertThat(revocations.isRevoked(jwt.parse(refresh, REFRESH).tokenId())).isFalse();
        doCallRealMethod().when(jwt).generate(anyLong(), eq(ACCESS));
        assertThat(refresh(refresh).accessToken()).isNotBlank();
    }

    private LoginResponse login() throws Exception {
        String body = http.perform(post("/api/v1/auth/login").contentType("application/json").content(
                        "{\"usernameOrEmail\":\"admin_demo\",\"password\":\"admin123@\"}"))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return mapper.treeToValue(mapper.readTree(body).get("data"), LoginResponse.class);
    }

    private LoginResponse refresh(String token) throws Exception {
        String body = http.perform(post("/api/v1/auth/refresh").contentType("application/json").content(
                        mapper.writeValueAsString(Map.of("refreshToken", token))))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return mapper.treeToValue(mapper.readTree(body).get("data"), LoginResponse.class);
    }

    @TestConfiguration(proxyBeanMethods = false)
    static class Database {
        @Bean(destroyMethod = "close")
        EmbeddedPostgres postgres() throws IOException {
            return EmbeddedPostgres.start();
        }

        @Bean
        DataSource dataSource(EmbeddedPostgres postgres) {
            DataSource ds = postgres.getPostgresDatabase();
            new ResourceDatabasePopulator(new ClassPathResource("auth-schema.sql"),
                    new ClassPathResource("db/migration/V10__create_revoked_tokens.sql")).execute(ds);
            return ds;
        }
    }
}

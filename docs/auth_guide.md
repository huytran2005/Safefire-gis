# HƯỚNG DẪN CHẠY & TÍCH HỢP MODULE AUTHENTICATION (JWT)
## Dự án Safefire – Hệ thống quản lý cơ sở thuộc diện kiểm tra PCCC

**Phụ trách:** Lê Khôi – BE Auth & JWT (`UC-001`, `UC-002`)  
**Công nghệ:** Spring Boot 4.2.1, Spring Security, JJWT 0.12.6, Java 17, PostgreSQL + PostGIS

---

## 1. Mục đích

Tài liệu hướng dẫn thành viên trong nhóm cách:
- Chạy và kiểm thử module Authentication (Đăng nhập, Làm mới token, Đăng xuất, Lấy thông tin người dùng).
- Tích hợp 4 API Auth cho **Web (Next.js)** và **Mobile (Flutter)**.
- Sử dụng các **Shared Contracts** (`CurrentUser`, `AuditEvent`) để phát triển tiếp phần **RBAC Middleware** và **Audit Log**.

---

## 2. Cấu trúc mã nguồn Auth

```text
backend/src/main/java/com/gtel/pccc/
├── auth/
│   ├── config/JwtProperties.java
│   ├── controller/AuthController.java
│   ├── dto/ (LoginRequest, LoginResponse, AuthUserResponse, RefreshTokenRequest, LogoutRequest)
│   ├── entity/User.java
│   ├── repository/ (UserRepository, UserPermissionProjection)
│   ├── service/ (AuthService, JwtService, UserAuthorityLoader, TokenRevocationService, InMemoryTokenRevocationService)
│   └── util/ClientIpResolver.java
└── common/
    ├── audit/ (AuditEvent, AuditActionTypes)
    └── security/ (SecurityConfig, JwtAuthenticationFilter, CurrentUser, PermissionGrant, PermissionAction, RestAuthenticationEntryPoint, RestAccessDeniedHandler)
```

---

## 3. Hướng dẫn chạy & kiểm thử local

### 3.1. Khởi động Database
Đảm bảo PostgreSQL + PostGIS đang chạy (xem chi tiết tại `docs/migration_guide.md`):

```bash
docker compose up -d postgres
# Hoặc nếu dùng Podman:
podman-compose up -d postgres
```

### 3.2. Chạy Unit Test
```bash
cd backend
./mvnw -Dtest="com.gtel.pccc.auth.*Test" test
```
Kết quả đạt chuẩn: `Tests run: 11, Failures: 0, Errors: 0`.

### 3.3. Chạy Backend (Spring Boot)
```bash
cd backend
./mvnw spring-boot:run
```
Server mặc định chạy tại `http://localhost:8080`. Flyway sẽ tự động áp dụng `V1`–`V9` (bao gồm 3 tài khoản demo).

### 3.4. Tài khoản demo (Development)
| Username | Vai trò | Mật khẩu | Email |
|---|---|---|---|
| `admin_demo` | `ADMIN` | `admin123@` | `admin@safefire.dev` |
| `leader_demo` | `LEADER` | `admin123@` | `leader@safefire.dev` |
| `inspector_demo` | `INSPECTOR` | `admin123@` | `inspector@safefire.dev` |

---

## 4. Danh sách API Authentication (dành cho Web & Mobile)

Base URL: `http://localhost:8080/api/v1/auth`

### 4.1. Đăng nhập — `POST /api/v1/auth/login` (Công khai)
Hỗ trợ đăng nhập bằng `username` hoặc `email`.

**Request:**
```json
{
  "usernameOrEmail": "admin_demo",
  "password": "admin123@"
}
```

**Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "<jwt-access-token>",
    "refreshToken": "<jwt-refresh-token>",
    "tokenType": "Bearer",
    "expiresInSeconds": 900,
    "user": {
      "id": 1,
      "username": "admin_demo",
      "email": "admin@safefire.dev",
      "fullName": "...",
      "organizationId": 1,
      "assignedAreaId": null,
      "roles": ["ADMIN"],
      "permissions": {
        "USER_MANAGEMENT": {
          "canView": true,
          "canCreate": true,
          "canUpdate": true,
          "canDelete": true,
          "canApprove": false,
          "canExport": true
        }
      }
    }
  }
}
```

### 4.2. Lấy thông tin user hiện tại — `GET /api/v1/auth/me` (Cần Bearer Token)
Header: `Authorization: Bearer <accessToken>`  
Trả về đối tượng `user` (cùng cấu trúc như mục 4.1).

### 4.3. Làm mới Token — `POST /api/v1/auth/refresh` (Công khai)
Áp dụng **Refresh Token Rotation**: `refreshToken` cũ bị thu hồi ngay sau khi dùng.

**Request:**
```json
{
  "refreshToken": "<jwt-refresh-token>"
}
```
Trả về cặp `accessToken` + `refreshToken` mới.

### 4.4. Đăng xuất — `POST /api/v1/auth/logout` (Cần Bearer Token)
Header: `Authorization: Bearer <accessToken>`  
**Request (tùy chọn gửi kèm `refreshToken` để thu hồi cả 2):**
```json
{
  "refreshToken": "<jwt-refresh-token>"
}
```

### 4.5. Các mã lỗi thường gặp
| HTTP | `errorCode` | Ý nghĩa |
|---|---|---|
| `401` | `INVALID_CREDENTIALS` | Sai username/email hoặc mật khẩu |
| `401` | `TOKEN_EXPIRED` | Access/Refresh token đã hết hạn |
| `401` | `TOKEN_INVALID` | Token sai chữ ký, sai loại hoặc đã bị thu hồi (logout/refresh) |
| `403` | `ACCOUNT_LOCKED` | Tài khoản đang bị khóa (`LOCKED`) |

---

## 5. Contract tích hợp (dành cho RBAC & Audit Log)

### 5.1. Lấy thông tin người dùng hiện tại (RBAC & Area Scope)
`JwtAuthenticationFilter` đã tự động xác thực token và đặt `CurrentUser` làm `principal` trong `SecurityContextHolder`:
- Trong Controller: dùng `@AuthenticationPrincipal CurrentUser currentUser`.
- Trong Service/Aspect: lấy từ `SecurityContextHolder.getContext().getAuthentication().getPrincipal()`.
- `CurrentUser` có sẵn: `userId()`, `roles()`, `permissions()`, `organizationId()`, `assignedAreaId()`, cùng các helper `hasRole(...)`, `hasAnyRole(...)`, `hasPermission(permissionCode, PermissionAction)`.
- `SecurityConfig` đã bật `@EnableMethodSecurity` và gắn authority dạng `ROLE_<roleCode>` (ví dụ `ROLE_ADMIN`).

### 5.2. Lắng nghe sự kiện để ghi `audit_logs`
`AuthService` phát sự kiện `AuditEvent` qua `ApplicationEventPublisher` cho các hành động:
- `LOGIN_SUCCESS`, `LOGIN_FAILED`, `TOKEN_REFRESH`, `LOGOUT` (định nghĩa trong `AuditActionTypes`).
- Bên module Audit chỉ cần tạo `@EventListener` nhận `AuditEvent` và lưu xuống bảng `audit_logs` (`actorUserId` có thể `null` khi login sai user không tồn tại).

### 5.3. Lưu ý tránh conflict Entity
`UserRepository` chỉ dùng native SQL query đọc các bảng `roles`, `permissions`, `user_roles`, `role_permissions`. Module RBAC & Audit có thể tạo JPA Entity cho 5 bảng (`roles`, `permissions`, `user_roles`, `role_permissions`, `audit_logs`) bình thường mà không bị trùng lặp.

---

## 6. Kiểm thử nhanh API bằng `curl`

Sau khi chạy `spring-boot:run`, mở terminal mới và chạy lần lượt:

```bash
# 1. Đăng nhập và lưu accessToken, refreshToken
LOGIN_RES=$(curl -s -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"usernameOrEmail":"admin_demo","password":"admin123@"}')

ACCESS_TOKEN=$(echo "$LOGIN_RES" | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['accessToken'])")
REFRESH_TOKEN=$(echo "$LOGIN_RES" | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['refreshToken'])")

# 2. Kiểm tra GET /me
curl -s http://localhost:8080/api/v1/auth/me \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# 3. Làm mới token (refreshToken cũ sẽ bị thu hồi)
curl -s -X POST http://localhost:8080/api/v1/auth/refresh \
  -H "Content-Type: application/json" \
  -d "{\"refreshToken\":\"$REFRESH_TOKEN\"}"

# 4. Đăng xuất (thu hồi cả accessToken và refreshToken)
curl -s -X POST http://localhost:8080/api/v1/auth/logout \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"refreshToken\":\"$REFRESH_TOKEN\"}"
```

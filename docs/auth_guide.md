# Authentication (JWT)

Phạm vi: login, refresh, logout và thông tin người dùng. Quyền chi tiết RBAC và
sự kiện Audit được triển khai trong PR riêng. Response user giữ profile và `roles`;
chưa có trường `permissions`.

## Chạy local

Khởi động PostgreSQL/PostGIS theo README. Trước khi chạy backend, đặt secret ngẫu nhiên
ít nhất 32 byte vào biến môi trường `JWT_SECRET`; ứng dụng sẽ dừng nếu thiếu secret.
Ví dụ Bash:

```bash
export JWT_SECRET="$(openssl rand -base64 48)"
cd backend
./mvnw spring-boot:run
```

Giữ secret ổn định giữa các lần restart và dùng cùng secret cho các instance.
Spring Boot không tự đọc file `.env` ở thư mục gốc; cần export biến môi trường.
Flyway chạy migration `V10` tạo bảng `revoked_tokens` trên database hiện có.

## API

Base URL: `/api/v1/auth`. Response dùng envelope `ApiResponse` (`success`, `code`,
`message`, `data`, `timestamp`).

| Method | Path | Request | Xác thực |
|---|---|---|---|
| POST | `/login` | `{"usernameOrEmail":"admin_demo","password":"admin123@"}` | Công khai |
| POST | `/refresh` | `{"refreshToken":"..."}` | Công khai |
| POST | `/logout` | `{"refreshToken":"..."}` hoặc không có body | Bearer access token |
| GET | `/me` | — | Bearer access token |

Login và refresh trả `accessToken`, `refreshToken`, `tokenType`, `expiresInSeconds`,
`user`. Profile gồm `id`, `username`, `email`, `fullName`, `organizationId`,
`assignedAreaId`, `roles`. Mật khẩu và hash không xuất hiện trong response.

Refresh token dùng một lần. Việc thu hồi dùng khóa chính trong PostgreSQL để chỉ
một request refresh thành công, kể cả khi chạy nhiều instance. Nếu cấp token mới
thất bại, transaction rollback để client có thể thử lại.

Logout thu hồi access token và refresh token cùng user nếu được gửi kèm. Client
phải gửi refresh token mới nhất; thiếu token này thì phiên vẫn có thể refresh.
Trạng thái thu hồi giữ qua restart. Các dòng hết hạn được dọn khi thu hồi token tiếp theo.

Mặc định access token có hạn 15 phút, refresh token 7 ngày. Có thể đổi bằng
`JWT_ACCESS_EXPIRATION_MS`, `JWT_REFRESH_EXPIRATION_MS`, `JWT_ISSUER`.

| HTTP | `code` | Ý nghĩa |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Thiếu username/password/refresh token |
| 401 | `INVALID_CREDENTIALS` | Sai tài khoản hoặc mật khẩu |
| 401 | `UNAUTHORIZED` | Thiếu Bearer token |
| 401 | `TOKEN_INVALID` | Token sai loại, không hợp lệ hoặc đã thu hồi |
| 401 | `TOKEN_EXPIRED` | Token hết hạn |
| 403 | `ACCOUNT_LOCKED` | Tài khoản bị khóa |

Các tài khoản demo chỉ dành cho development, xem migration `V6`.

## Kiểm thử

```bash
cd backend
./mvnw test
```

Test khởi động PostgreSQL tạm bằng `embedded-postgres`, không cần Docker hay
PostgreSQL đang chạy và không đụng database development. Schema fixture chỉ gồm
các bảng auth; migration `V10` được chạy thật. Các migration PostGIS `V1`–`V9` vẫn
cần kiểm thử riêng trên PostgreSQL có PostGIS.

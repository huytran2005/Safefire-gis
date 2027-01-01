# Safefire GIS — Backend Rules (`backend/`)

Áp dụng cho toàn bộ mã nguồn Spring Boot tại `backend/` (kế thừa rule từ `../AGENTS.md`).

## 1. Stack & Điểm khác biệt cần lưu ý
- **Spring Boot `4.2.1` + Java `17`** (group `com.gtel.pccc`, base URL `/api/v1`).
- Chú ý tương thích thư viện của Spring Boot 4 / Jackson: kiểm tra import thực tế đang dùng trong repo (ví dụ `SecurityConfig` dùng `tools.jackson.databind.ObjectMapper`, trong khi `ApiResponse` dùng `com.fasterxml.jackson.annotation.JsonInclude`) trước khi viết code serialization mới — không đoán package theo Spring Boot 2/3.
- `spring.jpa.hibernate.ddl-auto=validate` và `spring.jpa.open-in-view=false`: mọi Entity/Field mới bắt buộc khớp 100% với cột trong Flyway migration và tránh lazy-loading ngoài `@Transactional`.

## 2. Cấu trúc package theo feature
Tổ chức code theo domain feature trong `src/main/java/com/gtel/pccc/<feature>/` gồm:
- `controller/`, `service/`, `repository/`, `entity/`, `dto/`, và `config/` (nếu cần).
- Hạ tầng dùng chung đặt trong `com.gtel.pccc.common/` (`response`, `exception`, `security`, `audit`, `enums`, `config`).
- Không trả trực tiếp JPA `@Entity` ra Controller; luôn map sang `dto/` (Java `record` hoặc class DTO tách riêng request/response).

## 3. Chuẩn API, Exception & Bảo mật
- **Response Envelope:** Mọi API trả về `ApiResponse<T>` (`success`, `code`, `message`, `data`, `timestamp`) qua `ApiResponse.ok(...)` / `ApiResponse.error(...)`; phân trang dùng `PageResponse`.
- **Exception:** Ném `BusinessException(ErrorCode, ...)` để `GlobalExceptionHandler` xử lý tập trung thay vì tự `try/catch` trả response lỗi rời rạc trong Controller.
- **Security & Phân quyền:**
  - Endpoint mặc định phải xác thực JWT (`SecurityConfig`), chỉ mở `permitAll()` khi thật sự công khai.
  - Kiểm tra quyền RBAC qua `RbacAuthorizationService` / `@EnableMethodSecurity` và phạm vi địa bàn qua `AreaScopeService` khi truy vấn dữ liệu cơ sở/nghiệp vụ.
  - Các thao tác nhạy cảm/thay đổi dữ liệu quan trọng gắn `@Audited` và không log plaintext password/token (tuân thủ `AuditDataSanitizer`).
- **Tài liệu API:** Dùng `springdoc` (Swagger UI `/docs`, chỉ match `/api/v1/**`).

## 4. Database & Flyway
- Tham khảo `../docs/migration_guide.md` và `../docs/auth_guide.md` trước khi thêm bảng hoặc cột.
- Hiện đã có `V1` đến `V10`: luôn kiểm tra file `V*` lớn nhất trong `src/main/resources/db/migration/` trước khi tạo migration mới.
- Không đọc `.env` tự động trong Spring Boot; các config runtime lấy qua biến môi trường trong `application.properties` (như `JWT_SECRET` tối thiểu 32 byte).

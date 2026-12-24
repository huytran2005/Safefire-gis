# SafeFire GIS

Hệ thống quản lý công tác Phòng cháy chữa cháy (PCCC) & Bản đồ số GIS.

## Kiến trúc & Công nghệ
- **Backend** (`backend/`): Spring Boot 4.2.1 (Java 17), Spring Data JPA, Flyway, PostgreSQL + PostGIS
- **Web** (`web/`): Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
- **Mobile** (`mobile/`): Flutter (Dart)
- **Hạ tầng** (`docker-compose.yml`): PostgreSQL + PostGIS (`5432`), MinIO Object Storage (`9000` / Console `9001`)

---

## Quy ước nhánh (Git Flow)
- `main`: Nhánh production ổn định, chỉ merge từ `develop` hoặc `hotfix/*`.
- `develop`: Nhánh tích hợp chính cho các tính năng đang phát triển.
- `feature/<tên-tính-năng>`: Nhánh phát triển tính năng mới (tách từ `develop`).
- `fix/<tên-lỗi>`: Nhánh sửa lỗi (tách từ `develop`).
- `chore/<tên-công-việc>`: Nhánh cấu hình, tài liệu, refactor.

Quy ước commit theo **Conventional Commits**: `feat(...)`, `fix(...)`, `chore(...)`, `docs(...)`.

---

## Hướng dẫn chạy local

### 1. Khởi chạy Database & File Storage
```bash
cp .env.example .env
docker compose up -d
```

### 2. Chạy Database Migration & Seed (Flyway)
Flyway tự động áp các migration theo thứ tự khi Spring Boot khởi động:

| File | Mục đích |
|------|----------|
| `V1__init_postgis.sql` | Kích hoạt extension PostGIS (SRID 4326) |
| `V2__create_database_schema.sql` | Tạo 29 bảng nghiệp vụ + seed 3 roles (ADMIN, LEADER, INSPECTOR) |
| `V3__seed_administrative_units_and_organizations.sql` | Seed đơn vị hành chính + đơn vị quản lý (mẫu dev) |
| `V4__seed_dictionaries.sql` | Seed loại hình cơ sở, mức độ vi phạm, danh mục thiết bị PCCC (mẫu dev) |
| `V5__seed_facilities_equipment_infrastructure.sql` | Seed cơ sở PCCC, thiết bị, hạ tầng chữa cháy + GIS (mẫu dev) |
| `V6__seed_users_and_user_roles.sql` | Seed 3 tài khoản demo + gán role (mẫu dev) |
| `V7__seed_rbac_permissions.sql` | Seed permissions + ma trận role-permission (mẫu dev) |
| `V8__seed_checklist_template_and_criteria.sql` | Seed 1 checklist template + 24 tiêu chí (mẫu dev) |
| `V9__seed_remaining_operational_tables.sql` | Seed 14 bảng vận hành còn thiếu (mẫu dev) |

```bash
cd backend
./mvnw spring-boot:run
```

Backend cần biến môi trường `JWT_SECRET` ngẫu nhiên ít nhất 32 byte; xem
[hướng dẫn Auth](docs/auth_guide.md). Sau khi chạy, mở
[API Docs (Swagger UI)](http://localhost:8080/docs) để xem và gọi thử các API.


### 3. Chạy script validation dữ liệu seed
Kiểm tra toàn bộ dữ liệu đã seed (FK, unique, SRID, BCrypt, 24 tiêu chí, v.v.):

```bash
psql -v ON_ERROR_STOP=1 -U safefire -d safefire_gis -f backend/scripts/seed-validation.sql
```

Script trả về **exit code 0** nếu tất cả kiểm tra PASS, khác 0 nếu có lỗi.

### 4. Tài khoản demo (development-only)
Mật khẩu đã được băm BCrypt (salt ≥ 10), **không lưu plaintext**. Chỉ dùng cho môi trường phát triển.

| Tài khoản | Vai trò | Mật khẩu | Email |
|-----------|---------|----------|-------|
| `admin_demo` | ADMIN | `admin123@` | admin@safefire.dev |
| `leader_demo` | LEADER | `admin123@` | leader@safefire.dev |
| `inspector_demo` | INSPECTOR | `admin123@` | inspector@safefire.dev |


### 5. Chạy Backend (Spring Boot)
```bash
cd backend
./mvnw spring-boot:run
```

### 6. Chạy Web (Next.js)
```bash
cd web
npm install
npm run dev
```

### 7. Chạy Mobile (Flutter)
```bash
cd mobile
flutter pub get
flutter run
```

## Cấu hình Database (development)

| Thuộc tính | Giá trị |
|------------|---------|
| Host | `localhost` |
| Port | `5432` |
| Database | `safefire_gis` |
| Username | `safefire` |
| Password | `safefire_secret` |
| Driver | `org.postgresql.Driver` |
| Spatial extension | PostGIS 3.4 (SRID 4326) |

Kết nối trực tiếp qua `psql`:
```bash
docker exec -it safefire-postgis psql -U safefire -d safefire_gis
```

## Cấu trúc migration (Flyway)

Các file migration nằm tại `backend/src/main/resources/db/migration/`. Không sửa file đã áp dụng (V1, V2). Khi cần thay đổi dữ liệu đã seed, tạo migration phiên bản mới (`V10__...`, `V11__...`, v.v.).

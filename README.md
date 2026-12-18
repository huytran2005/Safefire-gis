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

### 2. Chạy Backend (Spring Boot)
```bash
cd backend
./mvnw spring-boot:run
```

### 3. Chạy Web (Next.js)
```bash
cd web
npm install
npm run dev
```

### 4. Chạy Mobile (Flutter)
```bash
cd mobile
flutter pub get
flutter run
```

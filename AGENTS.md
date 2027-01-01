# Safefire GIS — Project Agent Rules

Quy ước chung cho toàn bộ AI coding agents trong dự án **Safefire GIS (G1.8)**. Áp dụng cho cả repo; đọc thêm `AGENTS.md` trong từng thư mục con (`backend/`, `web/`, `mobile/`) khi làm việc ở module tương ứng.

## 1. Kiến trúc & Tech Stack thực tế
- `backend/`: Spring Boot `4.2.1` (Java `17`), Spring Data JPA (`ddl-auto=validate`, `open-in-view=false`), Flyway, PostgreSQL `16` + PostGIS `3.4` (`SRID 4326`).
- `web/`: Next.js `16.5.3` (App Router), React `19.3.1`, TypeScript `5` (`strict: true`), Tailwind CSS `4.3.3` (`@import "tailwindcss"` + `@theme`).
- `mobile/`: Flutter (Dart SDK `^3.14.3`), `material_ui`, `permission_handler`, `flutter_lints`.
- Hạ tầng local (`docker-compose.yml`): PostgreSQL/PostGIS (`5432`), MinIO (`9000` / Console `9001`).

## 2. Tài liệu tham chiếu (đọc khi làm đúng phạm vi)
- Tổng quan chạy local & tài khoản demo: `README.md`
- Database, schema & Flyway migration: `docs/migration_guide.md`
- Authentication JWT, OpenAPI & `ApiResponse`: `docs/auth_guide.md`

## 3. Ranh giới bất biến (Hard Guardrails)
- **Không sửa Flyway migration cũ:** Các file trong `backend/src/main/resources/db/migration/` (`V1`–`V10` và các file đã merge) là bất biến. Mọi thay đổi schema/seed phải tạo file mới `V<số_tiếp_theo>__<mo_ta_snake_case>.sql`.
- **Không lộ hoặc commit secrets:** Không ghi `JWT_SECRET`, mật khẩu DB, token thật vào source code hoặc commit `.env`. Khi thêm biến môi trường mới, chỉ cập nhật `.env.example` và `README.md`/docs.
- **Chuẩn GIS `SRID 4326`:** Tọa độ không gian dùng WGS84 (`SRID 4326`) với thứ tự `[longitude, latitude]` (kinh độ trước, vĩ độ sau) theo chuẩn PostGIS và GeoJSON (`GeoPoint`).
- **Tối thiểu thay đổi ngoài phạm vi:** Không tự ý nâng cấp version dependency, không refactor hàng loạt file không liên quan, không xóa comment/TODO nghiệp vụ hiện có của thành viên khác.

## 4. Quy ước Git & Phối hợp nhóm
- **Git Flow:** Tách nhánh `feature/<ten>`, `fix/<ten>`, `chore/<ten>` từ `main`. Không sửa hoặc push trực tiếp lên `main`, luôn merge qua Pull Request.
- **Conventional Commits:** Dùng `feat(scope): ...`, `fix(scope): ...`, `chore(scope): ...`, `docs(scope): ...` (ví dụ `scope`: `backend`, `web`, `mobile`, `db`, `auth`).
- **Đồng bộ API contract:** Khi sửa endpoint hoặc DTO ở `backend/`, giữ đúng envelope `ApiResponse` và cập nhật/đối chiếu type tương ứng ở `web/src/types/` và `mobile/` (hoặc ghi chú rõ trong tóm tắt để thành viên module kia biết).

## 5. Phạm vi kiểm tra
- Không tự động chạy full build, Docker, Flyway migration thực tế hay test suite nặng sau khi sửa code trừ khi người dùng yêu cầu rõ; việc build, chạy thử và review cuối cùng do thành viên nhóm thực hiện.
- Khi hoàn thành task, tóm tắt rõ: danh sách file đã tạo/sửa, các giả định hoặc thay đổi contract (nếu có), và những điểm thành viên nên kiểm tra lại khi test thủ công.

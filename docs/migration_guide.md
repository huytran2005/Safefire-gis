# HƯỚNG DẪN KHỞI TẠO DATABASE VÀ CHẠY MIGRATION
## Dự án Safefire – Hệ thống quản lý cơ sở thuộc diện kiểm tra PCCC

**Phụ trách:** Người 1 – Schema & Migration  
**Công nghệ:** PostgreSQL 16, PostGIS 3.4, Flyway, Spring Boot  
**Database:** `safefire_gis`

---

## 1. Mục đích

Tài liệu hướng dẫn thành viên trong nhóm cách khởi tạo database, cấu hình kết nối PostgreSQL và thực hiện các migration SQL để tạo cấu trúc cơ sở dữ liệu cho hệ thống Safefire.

Database được quản lý bằng Flyway nhằm đảm bảo cấu trúc bảng và các thay đổi về sau được kiểm soát theo phiên bản.

## 2. Công nghệ sử dụng

| Thành phần | Phiên bản / Công nghệ |
|---|---|
| Database | PostgreSQL 16 |
| Spatial Database | PostGIS 3.4 |
| Migration Tool | Flyway |
| Backend | Spring Boot |
| Database Driver | PostgreSQL JDBC |
| ORM | Spring Data JPA / Hibernate |
| Build Tool | Maven Wrapper |

## 3. Cấu trúc thư mục Migration

Các file migration được đặt tại:

```text
backend/
└── src/
    └── main/
        └── resources/
            └── db/
                └── migration/
                    ├── V1__init_postgis.sql
                    └── V2__create_database_schema.sql
```

### 3.1. Migration V1 – Khởi tạo PostGIS

File: `V1__init_postgis.sql`

Nội dung:

```sql
CREATE EXTENSION IF NOT EXISTS postgis;
```

Mục đích:
- Kích hoạt extension PostGIS.
- Hỗ trợ lưu trữ và truy vấn dữ liệu không gian.
- Cho phép sử dụng kiểu dữ liệu `geometry(Point, 4326)`.

### 3.2. Migration V2 – Tạo cấu trúc database

File: `V2__create_database_schema.sql`

Mục đích:
- Tạo 29 bảng nghiệp vụ của hệ thống.
- Thiết lập khóa chính (Primary Key).
- Thiết lập khóa ngoại (Foreign Key).
- Thiết lập các ràng buộc dữ liệu (CHECK, UNIQUE).
- Tạo các chỉ mục phục vụ truy vấn.
- Tạo chỉ mục không gian GiST.
- Tạo trigger cập nhật thời gian `updated_at`.
- Tạo trigger đồng bộ tọa độ GIS.
- Khởi tạo dữ liệu vai trò mặc định.

Các nhóm dữ liệu chính:
- Tổ chức, đơn vị hành chính và tài khoản.
- Vai trò, quyền và phân quyền.
- Cơ sở thuộc diện kiểm tra PCCC.
- Thiết bị và đánh giá nguy cơ cháy nổ.
- Kế hoạch và phiên kiểm tra.
- Checklist và kết quả kiểm tra.
- Vi phạm, khắc phục và phúc tra.
- Hạ tầng PCCC và dữ liệu GIS.
- Nhật ký hệ thống, sao lưu và cấu hình.

## 4. Yêu cầu môi trường

Trước khi chạy dự án, máy tính cần cài đặt:

1. Docker Desktop.
2. JDK tương thích với cấu hình dự án.
3. Git (nếu lấy mã nguồn từ repository).
4. Maven Wrapper có sẵn trong dự án.

Kiểm tra Docker:

```powershell
docker --version
docker compose version
```

Kiểm tra Java:

```powershell
java -version
```

## 5. Cấu hình database

Database sử dụng các thông tin kết nối mặc định trong môi trường phát triển:

| Thuộc tính | Giá trị |
|---|---|
| Host | localhost |
| Port | 5432 |
| Database | safefire_gis |
| Username | safefire |
| Password | safefire_secret |
| Driver | org.postgresql.Driver |

**Lưu ý:** Đây là thông tin cấu hình phát triển cục bộ của dự án. Khi triển khai môi trường thật, cần thay đổi mật khẩu và quản lý thông tin kết nối bằng biến môi trường hoặc hệ thống quản lý secrets.

## 6. Khởi động PostgreSQL bằng Docker

Mở PowerShell tại thư mục gốc dự án:

```powershell
VÍ DỤ  cd D:\VO_THI_KIM_CUONG_2005\HKDN\Project\Safefire-gis
```

Khởi động service PostgreSQL:

```powershell
docker compose up -d postgres
```

Kiểm tra container:

```powershell
docker ps
```

Container PostgreSQL của dự án có tên:

```text
safefire-postgis
```

Kiểm tra PostgreSQL đã sẵn sàng:

```powershell
docker exec safefire-postgis pg_isready -U safefire -d safefire_gis
```

Nếu PostgreSQL hoạt động bình thường, kết quả sẽ thông báo server đang chấp nhận kết nối.

**Lưu ý:** Không sử dụng `docker compose down -v` vì lệnh này có thể xóa volume chứa dữ liệu database.

## 7. Cấu hình kết nối trong Spring Boot

File cấu hình:

```text
backend/src/main/resources/application.properties
```

Nội dung cấu hình database và Flyway:

```properties
spring.application.name=safefire-backend

spring.datasource.url=jdbc:postgresql://localhost:5432/safefire_gis
spring.datasource.username=safefire
spring.datasource.password=safefire_secret
spring.datasource.driver-class-name=org.postgresql.Driver

spring.flyway.enabled=true
spring.flyway.locations=classpath:db/migration

spring.jpa.hibernate.ddl-auto=none
spring.jpa.show-sql=true
spring.jpa.open-in-view=false
```

Giải thích:

- `spring.datasource.url`: Địa chỉ kết nối database.
- `spring.datasource.username`: Tài khoản PostgreSQL.
- `spring.datasource.password`: Mật khẩu database.
- `spring.flyway.enabled=true`: Bật Flyway.
- `spring.flyway.locations`: Đường dẫn chứa file migration.
- `spring.jpa.hibernate.ddl-auto=none`: Không cho Hibernate tự động tạo hoặc thay đổi cấu trúc bảng.

Việc sử dụng `ddl-auto=none` giúp Flyway là công cụ chịu trách nhiệm quản lý schema.

## 8. Chạy Migration

### Bước 1. Di chuyển vào thư mục backend

```powershell
ví dụ cd D:\VO_THI_KIM_CUONG_2005\HKDN\Project\Safefire-gis\backend
```

### Bước 2. Khởi chạy Spring Boot

```powershell
.\mvnw.cmd spring-boot:run
```

Khi ứng dụng khởi động, Flyway tự động thực hiện các migration chưa được áp dụng.

Thứ tự thực hiện:

1. Flyway kiểm tra lịch sử migration.
2. Chạy V1 để kích hoạt PostGIS.
3. Chạy V2 để tạo cấu trúc database.
4. Ghi nhận trạng thái migration vào bảng `flyway_schema_history`.

Nếu migration thành công, log sẽ có thông báo tương tự:

```text
Successfully applied 2 migrations to schema "public"
```

Số lượng migration thực tế được áp dụng có thể ít hơn nếu một số phiên bản đã chạy trước đó.

**Lưu ý:** Không cần chạy lại SQL thủ công nếu Flyway đã thực hiện thành công.

## 9. Kiểm tra kết quả Migration

Mở PowerShell và thực hiện các lệnh sau.

### 9.1. Kiểm tra số lượng bảng nghiệp vụ

```powershell
docker exec safefire-postgis psql -U safefire -d safefire_gis -c "SELECT COUNT(*) AS total_business_tables FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE' AND table_name NOT IN ('flyway_schema_history', 'spatial_ref_sys');"
```

Kết quả mong đợi:

```text
total_business_tables
---------------------
29
```

### 9.2. Kiểm tra lịch sử Flyway

```powershell
docker exec safefire-postgis psql -U safefire -d safefire_gis -c "SELECT installed_rank, version, description, success FROM flyway_schema_history ORDER BY installed_rank;"
```

Kết quả cần có:
- Version 1 – init postgis.
- Version 2 – create database schema.
- Cột `success` có giá trị `t` đối với các migration thành công.

### 9.3. Kiểm tra khóa ngoại

```powershell
docker exec safefire-postgis psql -U safefire -d safefire_gis -c "SELECT COUNT(*) AS total_foreign_keys FROM information_schema.table_constraints WHERE constraint_schema = 'public' AND constraint_type = 'FOREIGN KEY';"
```

Kết quả đã xác minh trên database dự án: 44 khóa ngoại.

### 9.4. Kiểm tra trigger

```powershell
docker exec safefire-postgis psql -U safefire -d safefire_gis -c "SELECT COUNT(*) AS total_user_triggers FROM pg_trigger trg JOIN pg_class tbl ON tbl.oid = trg.tgrelid JOIN pg_namespace ns ON ns.oid = tbl.relnamespace WHERE ns.nspname = 'public' AND NOT trg.tgisinternal AND tbl.relname <> 'spatial_ref_sys';"
```

Kết quả đã xác minh trên database dự án: 15 trigger.

## 10. Một số lưu ý khi phát triển

1. Không chỉnh sửa trực tiếp file migration đã được áp dụng trên database dùng chung.
2. Khi cần thay đổi schema, tạo file migration mới theo quy tắc đặt tên Flyway.
3. Tên file có định dạng:

```text
V3__description.sql
V4__description.sql
V5__description.sql
```

Ví dụ:

```text
V3__add_inspection_field.sql
```

4. Không tự ý xóa bảng hoặc thay đổi kiểu dữ liệu khi chưa trao đổi với thành viên phụ trách database.
5. Các Entity Java phải ánh xạ đúng cấu trúc database.
6. Không sử dụng Hibernate để tự động tạo schema.
7. Không xóa Docker volume hoặc database đang chứa dữ liệu dự án.

## 11. Xử lý một số lỗi thường gặp

### Lỗi 1. PostgreSQL chưa khởi động

Kiểm tra:

```powershell
docker ps
```

Nếu container chưa chạy, khởi động lại service PostgreSQL bằng Docker Compose tại thư mục có file compose phù hợp.

### Lỗi 2. Port 5432 đã được sử dụng

Kiểm tra container:

```powershell
docker ps
```

Không tự ý dừng container hoặc thay đổi port của các dự án khác. Cần xác định dịch vụ đang sử dụng port trước khi điều chỉnh cấu hình.

### Lỗi 3. Flyway báo migration đã được áp dụng

Kiểm tra:

```sql
SELECT installed_rank, version, description, success
FROM flyway_schema_history
ORDER BY installed_rank;
```

Nếu migration đã thành công, Flyway sẽ không thực hiện lại phiên bản đó trong lần khởi chạy thông thường.

### Lỗi 4. Spring Boot không khởi động được do port 8080

Kiểm tra ứng dụng hoặc dịch vụ đang sử dụng port 8080 trước khi thay đổi cấu hình. Lỗi này không đồng nghĩa với việc migration database thất bại.

---

## 12. Kết quả triển khai đã xác minh

Trên database `safefire_gis` của dự án, các kết quả kiểm tra đã ghi nhận:

| Hạng mục | Kết quả |
|---|---:|
| Bảng nghiệp vụ | 29 |
| Foreign Key | 44 |
| CHECK nghiệp vụ | 78 |
| Index nghiệp vụ | 86 |
| GiST index GIS | 2 |
| Trigger nghiệp vụ | 15 |
| Flyway migration | V1, V2 thành công |

**Trạng thái:** Các migration V1 và V2 đã được áp dụng thành công trên database phát triển của dự án.

**Ghi chú:** Các số liệu trên là kết quả xác minh database hiện tại. Việc kiểm thử cài đặt hoàn toàn mới trên một database sạch riêng biệt cần được thực hiện và ghi nhận riêng trước khi xác nhận hoàn tất kiểm thử migration.

---

**Người phụ trách:** Võ Thị Kim Cương – Schema & Migration  
**Dự án:** Safefire – Hệ thống quản lý cơ sở thuộc diện kiểm tra PCCC  
**Đơn vị:** Nhóm G1.8 – HKDN UTH - GTEL OTS
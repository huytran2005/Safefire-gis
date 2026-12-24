# Safefire GIS — Hệ thống quản lý PCCC (G1.8)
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


---

## 6. Khởi chạy server (Frontend)

```bash
# 1. Di chuyển vào thư mục frontend
cd web

# 2. Cài đặt dependencies (chỉ cần chạy lần đầu)
npm install

# 3. Chạy server phát triển
npm run dev
```

Ứng dụng sẽ chạy tại: **http://localhost:3000**

| Lệnh | Mô tả |
|------|-------|
| `npm run dev` | Chạy dev server (Turbopack), hot-reload |
| `npm run build` | Build cho production |
| `npm start` | Chạy production server (sau khi `build`) |
| `npm run lint` | Chạy ESLint |

### Tài khoản demo (chưa có Backend API)

Dữ liệu đăng nhập hiện tại hardcode trong `web/src/services/auth.service.ts`:

| Username | Password | Vai trò | Trang mặc định |
|----------|----------|---------|----------------|
| `admin_demo` | `admin123@` | ADMIN | `/admin/tai-khoan` |
| `leader_demo` | `admin123@` | LEADER | `/leader/dashboard` |
| `inspector_demo` | `admin123@` | INSPECTOR | `/inspector/co-so` |

Trang chủ (`/`) tự redirect về `/login`. Middleware (`web/src/middleware.ts`) bảo vệ các prefix `/admin`, `/leader`, `/inspector` dựa vào cookie `hkdn_session`.

---

## 7. Cách tạo 1 trang mới dựa trên khung Layout

Mỗi trang mới cần **2 file** trong `web/src/app/<role>/<trang>/`. Layout (Header, Sidebar, ContentPanel) đã được sẵn sàng trong `AppShell` — thành viên khác **không được can thiệp vào Header và Sidebar**, chỉ phát triển nội dung trang (children) render vào `ContentPanel`.

### Bước 1: Tạo route layout

Tạo file `web/src/app/<role>/<trang>/layout.tsx`, import Layout tương ứng cho role và wrap `children`:

```tsx
import AdminLayout from "@/layouts/admin/AdminLayout"; // hoặc LeaderLayout / InspectorLayout

export default function <Trang>RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminLayout>{children}</AdminLayout>;
}
```

Next.js sẽ áp dụng layout này cho mọi `page.tsx` nằm trong cùng thư mục.

### Bước 2: Tạo trang nội dung

Tạo file `web/src/app/<role>/<trang>/page.tsx`, export default component. Chỉ cần viết phần thân của trang, không bao quanh layout:

```tsx
export const instant = false; // tắt prefetch (tuỳ chọn)

export default function TaiKhoanPage() {
  return (
    <div className="flex flex-col gap-[1.5rem]">
      {/* Tiêu đề trang */}
      <div className="flex items-center justify-between">
        <h2 className="text-[20px] font-semibold text-[#111827]">
          Quản lý tài khoản
        </h2>
      </div>

      {/* Card nội dung */}
      <div className="rounded-[var(--radius-card)] border border-[#E5E7EB] bg-white p-[1.5rem]">
        <p className="text-[#374151] text-sm">
          Vùng này là nội dung trang nghiệp vụ. Layout chỉ cung cấp Outlet;
          phát triển form/bảng tại đây, không sửa cấu trúc Layout.
        </p>
      </div>
    </div>
  );
}
```

### Ví dụ đầy đủ (trang Báo cáo cho ADMIN)

**File 1:** `web/src/app/admin/bao-cao/layout.tsx`
```tsx
import AdminLayout from "@/layouts/admin/AdminLayout";

export default function BaoCaoRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminLayout>{children}</AdminLayout>;
}
```

**File 2:** `web/src/app/admin/bao-cao/page.tsx`
```tsx
export const instant = false;

export default function BaoCaoPage() {
  return (
    <div className="flex flex-col gap-[1.5rem]">
      <div className="flex items-center justify-between">
        <h2 className="text-[20px] font-semibold text-[#111827]">Báo cáo</h2>
      </div>
      <div className="rounded-[var(--radius-card)] border border-[#E5E7EB] bg-white p-[1.5rem]">
        <p className="text-[#374151] text-sm">Nội dung báo cáo tại đây.</p>
      </div>
    </div>
  );
}
```

Sau đó, nếu muốn menu Sidebar hiển thị trang này, hãy thêm mục vào `web/src/configs/menu/menuConfig.ts` (`MENU_CONFIGS.ADMIN.items`):

```ts
{ key: "bao-cao", label: "Báo cáo", icon: "ChartColumn", route: "/admin/bao-cao" },
```

Luồng xử lý khi bấm menu (`AppShell.handleItemClick`):
1. Tra cứu `key` trong `config.items` và `config.footer`.
2. Nếu `key === "dang-xuat"` → gọi `logout()`, về `/login`.
3. Nếu `key === "ho-so"` → về `roleConfig.defaultRoute`.
4. Ngược lại → `router.push(item.route hoặc children[0].route)`.

---

## 8. Quy ước đặt tên, đơn vị và các nguyên tắc khác

Nội dung dưới đây trích từ `tailieuhkdn/guidelines.docx` và áp dụng toàn dự án.

### 8.1. Đơn vị

**Sử dụng `rem` (không dùng `px` cứng), trừ màu sắc (hex) và z-index.**

Vì `1rem = 16px` (root font-size), quy đổi tham khảo:

| px | rem |
|----|-----|
| 4px | 0.25rem |
| 6px | 0.375rem |
| 8px | 0.5rem |
| 16px | 1rem |
| 24px | 1.5rem |
| 32px | 2rem |
| 40px | 2.5rem |
| 48px | 3rem |
| 768px (tablet) | 48rem |
| 1024px (desktop) | 64rem |

Ví dụ viết component:

```tsx
// Đúng (rem)
<div className="p-[2rem] gap-[1.5rem] rounded-[0.5rem]">
// Sai (px cứng)
<div className="p-[32px] gap-[24px] rounded-8">
```

Các token đã định nghĩa sẵn trong `web/src/app/globals.css` (dùng qua `var(--...)`):

| Token | Giá trị | Mô tả |
|-------|---------|-------|
| `--spacing-page` | `2rem` | Padding trang |
| `--spacing-gap` | `1.5rem` | Khoảng cách giữa panel |
| `--radius-button` | `0.375rem` | Bo tròn nút |
| `--radius-input` | `0.375rem` | Bo tròn input |
| `--radius-badge` | `0.25rem` | Bo tròn badge |
| `--radius-card` | `0.5rem` | Bo tròn card |
| `--radius-modal` | `0.75rem` | Bo tròn modal |
| `--height-header` | `2.5rem` | Chiều cao Header |
| `--height-sidebar-item` | `2.5rem` | Chiều cao item Sidebar |
| `--height-auth-input` | `3rem` | Chiều cao input form login |

### 8.2. Breakpoint / Media query

Theo Swiss Minimalism, breakpoint: **768px (tablet)** và **1024px (desktop)**. Trong CSS dùng `rem`:

| Thiết bị | Breakpoint | Trong CSS |
|----------|------------|-----------|
| Mobile | `< 768px` | `@media (max-width: 47.99875rem)` |
| Tablet | `768px → 1023px` | `@media (min-width: 48rem) and (max-width: 63.99875rem)` |
| Desktop | `≥ 1024px` | `@media (min-width: 64rem)` |

Quy tắc responsive cho layout:
- **Mobile (dưới 768px):** Sidebar rút gọn thành Drawer/Menu, Content chiếm toàn width, padding trang `1.5rem`.
- **Tablet (768px → 1023px):** Co giãn Sidebar + Content, giữ padding `2rem`.
- **Desktop (≥1024px):** Layout gốc 1440px, padding `2rem`, gap `1.5rem`.

### 8.3. Quy ước đặt tên

| Thành phần | Quy ước | Ví dụ |
|------------|---------|-------|
| File component | PascalCase, `.tsx` | `SidebarItem.tsx`, `TaiKhoanPage.tsx` |
| File layout | PascalCase, suffix `Layout` | `AdminLayout.tsx`, `AppShell.tsx` |
| File trang | `page.tsx` hoặc `layout.tsx` trong route | `web/src/app/admin/tai-khoan/page.tsx` |
| Component UI chung | PascalCase, thư mục `components/ui/` | `Button.tsx`, `IconButton.tsx` |
| Biến CSS token | kebab-case, `--` đầu | `--spacing-page`, `--radius-card` |
| Class Tailwind arbitrary | `rem` | `w-[3rem]`, `p-[2rem]` |
| Route URL | kebab-case, tiếng Việt không dấu | `/admin/tai-khoan`, `/leader/dashboard` |
| Menu `key` | kebab-case, tiếng Việt không dấu | `quan-ly-tai-khoan`, `bao-cao` |

### 8.4. Màu sắc & Design tokens

Màu nhấn theo role (đã định nghĩa trong `globals.css` và `roles.ts`):

| Role | Màu chính | Màu nền nhạt | Badge |
|------|-----------|--------------|-------|
| ADMIN | `#6D28D9` | `#F5F3FF` | `ADMIN` |
| LEADER | `#EA580C` | `#FFF7ED` | `LÃNH ĐẠO` |
| INSPECTOR | `#2563EB` | `#EFF6FF` | `CÁN BỘ KT` |

Màu ngữ nghĩa:

| Ý nghĩa | Mã màu |
|---------|--------|
| Thành công | `#16A34A` |
| Cảnh báo | `#D97706` |
| Nguy hiểm / Lỗi | `#DC2626` |
| Thông tin | `#2563EB` |

Nền: `#F9FAFB`; Bề mặt panel: `#FFFFFF`; Viền: `#E5E7EB`; Chữ chính: `#111827`; Chụ màu phụ: `#374151`.

**Quy ước:** Ưu tiên viền hơn shadow; không dùng đổ shadow theo thiết kế Figma.

### 8.5. Phông chữ & cỡ chữ

- Phông chữ chính: **Inter** (đăng ký qua `next/font/google` trong `web/src/app/layout.tsx`).
- Cỡ chữ tham khảo (theo frame 1440×1024):
  - Tiêu đề trang lớn: `≈24px` (font-semibold 600)
  - Tiêu đề card/nhỏ: `≈18–20px`
  - Chữ thường: `≈14px`
  - Chữ chú thích nhỏ: `≈11–12px`
  - Headline/Login: `≈32–40px`

### 8.6. Bo tròn & khoảng cách

- Nút/Input: `0.375rem` (6px)
- Badge: `0.25rem` (4px)
- Card: `0.5rem` (8px)
- Modal: `0.75rem` (12px)
- Padding trang: `2rem` (desktop), `1.5rem` (mobile)
- Khoảng cách panel: `1.5rem`

### 8.7. Icon

- Thư viện icon: **Lucide React** (`lucide-react`).
- Kích thước iconSidebar: `20px` (≈`1.25rem`); icon Header/Toolbar: `16px`–`20px`.
- Sidebar chỉ hiển thị **icon-only** (không chữ trên Desktop theo thiết kế hiện tại), cần thêm `aria-label` cho acessibility.

### 8.8. Cấu trúc thư mục quan trọng

```
web/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # RootLayout + AuthProvider (không chỉnh)
│   │   ├── page.tsx            # Trang chủ, redirect /login (không chỉnh)
│   │   ├── admin/layout.tsx    # Route layout ADMIN -> AdminLayout
│   │   ├── admin/<trang>/page.tsx   # Trang mới của ADMIN
│   │   ├── leader/layout.tsx   # Route layout LEADER -> LeaderLayout
│   │   ├── inspector/layout.tsx       # Route layout INSPECTOR -> InspectorLayout
│   │   ├── login/              # Trang đăng nhập
│   │   ├── forbidden/          # Trang 403
│   │   └── not-found.tsx       # Trang 404
│   ├── layouts/
│   │   ├── AppShell.tsx        # Layout CHUNG (Header + Sidebar + ContentPanel) — KHÔNG chỉnh Header/Sidebar
│   │   ├── admin/AdminLayout.tsx
│   │   ├── leader/LeaderLayout.tsx
│   │   └── inspector/InspectorLayout.tsx
│   ├── components/layout/
│   │   ├── Header.tsx          # Header (locked)
│   │   ├── Sidebar.tsx         # Sidebar menu (locked)
│   │   ├── SidebarItem.tsx     # Item menu (màu active/hover theo role)
│   │   ├── SidebarFooter.tsx   # Footer menu (Hồ sơ, Đăng xuất)
│   │   └── ...
│   ├── configs/menu/
│   │   ├── roles.ts            # ROLE_CONFIG (màu, badge, defaultRoute, prefix)
│   │   └── menuConfig.ts       # MENU_CONFIGS (danh mục menu theo vai trò)
│   ├── contexts/auth/
│   │   └── AuthContext.tsx     # AuthProvider, useAuth
│   ├── hooks/auth/
│   │   └── useAuth.ts          # useCurrentUser, useRequireRole
│   ├── services/auth.service.ts # Dịch vụ auth (demo)
│   ├── middleware.ts           # Bảo vệ route theo role & cookie
│   ├── app/globals.css         # Design tokens (rem), breakpoint
│   └── lib/utils.ts            # cn() helper
```

### 8.9. Lưu ý phát triển

- Tất cả trang phía client phải bắt đầu bằng `"use client"`.
- Không được sử dụng `loadAllPagesAsync`, `setPluginData`, `createImageAsync` (không được hỗ trợ trong môi trường này).
- Không được can thiệp cấu trúc `Header` và `Sidebar` trong `AppShell` (phần locked). Nếu cần thay đổi màu nhấn/badge/menu, chỉnh tại `roles.ts` và `menuConfig.ts`.
- Phân quyền frontend không thay cho kiểm tra quyền ở Backend. Middleware đã bảo vệ route theo cookie `hkdn_session`.
- Sau khi đăng xuất, console trình duyệt sẽ xóa khi điều hướng. Nên bật **"Preserve log"** trong DevTools → Console để xem log.
- Không hardcode màu role trong component; hãy dùng `roleConfig.accent` / `roleConfig.accentSoft` truyền từ `AppShell` xuống.

### 9. Chạy Mobile (Flutter)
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
---


# Safefire GIS — Frontend (Next.js)

Dự án giao diện quản lý PCCC (người dùng, lãnh đạo, cán bộ kiểm tra).
Stack: **Next.js 16**, **React 19**, **Tailwind CSS 4**, TypeScript.

---

## 1. Cách chạy server

```bash
# 1. Di chuyển vào thư mục frontend
cd web

# 2. Cài đặt dependencies (chỉ cần chạy lần đầu)
npm install

# 3. Chạy server phát triển (mặc định http://localhost:3000)
npm run dev

# 4. Build production
npm run build

# 5. Chạy production server (sau khi build)
npm start
```

- Trang chủ (`/`) tự redirect về `/login`.
- Middleware (`web/src/middleware.ts`) bảo vệ các prefix `/admin`, `/leader`, `/inspector`.

---

## 2. Tài khoản demo (chờ Backend API)

| Username | Password | Vai trò | Trang mặc định |
|----------|----------|---------|----------------|
| `admin_demo` | `admin123@` | ADMIN | `/admin/tai-khoan` |
| `leader_demo` | `admin123@` | LEADER | `/leader/dashboard` |
| `inspector_demo` | `admin123@` | INSPECTOR | `/inspector/co-so` |

Dữ liệu login hiện tại là hardcode trong `web/src/services/auth.service.ts` (`DEMO_ACCOUNTS`). Khi Backend sẵn sàng, thành viên Backend sẽ gán lại `authService.login` để gọi API thật.

---

## 3. Cấu trúc thư mục quan trọng

```
web/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # RootLayout, bao AuthProvider (không chỉnh)
│   │   ├── page.tsx            # Trang chủ, redirect /login (không chỉnh)
│   │   ├── admin/layout.tsx    # Route layout ADMIN -> AdminLayout
│   │   ├── admin/tai-khoan/page.tsx   # Ví dụ trang ADMIN
│   │   ├── leader/layout.tsx   # Route layout LEADER -> LeaderLayout
│   │   ├── leader/dashboard/page.tsx  # Ví dụ trang LEADER
│   │   ├── inspector/layout.tsx       # Route layout INSPECTOR -> InspectorLayout
│   │   ├── inspector/co-so/page.tsx   # Ví dụ trang INSPECTOR
│   │   ├── login/              # Trang đăng nhập
│   │   ├── forbidden/          # Trang 403
│   │   ├── not-found.tsx       # Trang 404
│   │   └── ...
│   ├── layouts/
│   │   ├── AppShell.tsx        # Layout CHUNG (Header + Sidebar + ContentPanel)
│   │   ├── admin/AdminLayout.tsx     # wrapper AppShell cho ADMIN
│   │   ├── leader/LeaderLayout.tsx   # wrapper AppShell cho LEADER
│   │   └── inspector/InspectorLayout.tsx # wrapper AppShell cho INSPECTOR
│   ├── components/layout/
│   │   ├── Header.tsx          # Header (không customize từ ngoài)
│   │   ├── Sidebar.tsx         # Sidebar menu (không customize từ ngoài)
│   │   ├── SidebarItem.tsx
│   │   ├── SidebarFooter.tsx   # Footer menu (Hồ sơ, Đăng xuất)
│   │   └── ...
│   ├── configs/menu/
│   │   ├── roles.ts            # ROLE_CONFIG (màu, badge, defaultRoute, prefix)
│   │   └── menuConfig.ts       # MENU_CONFIGS (danh mục menu theo vai trò)
│   ├── contexts/auth/
│   │   └── AuthContext.tsx     # AuthProvider, useAuth, login/logout
│   ├── hooks/auth/
│   │   └── useAuth.ts          # useCurrentUser, useRequireRole
│   ├── services/auth.service.ts # Dịch vụ auth (demo + clearSession)
│   ├── middleware.ts           # Bảo vệ route theo role & cookie hkdn_session
│   ├── globals.css             # Biến Tailwind & theme (màu theo vai trò)
│   └── lib/utils.ts            # cn() helper
```

---

## 4. Layout chung (AppShell) — phần KHÔNG được chỉnh

`web/src/layouts/AppShell.tsx` là **layout duy nhất dùng chung** cho tất cả vai trò. Nó render:

- **Header** — avatar, tiêu đề, badge, tìm kiếm, cài đặt, thông báo.
- **Sidebar** — menu chính (icon-only) + menu footer (Hồ sơ, Đăng xuất).
- **ContentPanel** — vùng chứa nội dung trang nghiệp vụ (`children`).

Các thành viên khác **không được can thiệp vào cấu trúc Header và Sidebar** (nằm trong `AppShell`, không expose prop để tuỳ chỉnh). Nhiệm vụ của các thành viên là phát triển **nội dung trang** (children) được inject vào `ContentPanel`.

Mỗi role có một layout wrapper gọi `AppShell` với `roleConfig` và `config` cố định:

```tsx
// web/src/layouts/admin/AdminLayout.tsx (ví dụ)
import { AppShell } from "@/layouts/AppShell";
import { ROLE_CONFIG } from "@/configs/menu/roles";
import { MENU_CONFIGS } from "@/configs/menu/menuConfig";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      roleConfig={ROLE_CONFIG.ADMIN}   // màu, badge, defaultRoute, prefix
      config={MENU_CONFIGS.ADMIN}      // danh mục menu + footer
      headerTitle="Người dùng"         // tiêu đề hiển thị trên Header
      showNotificationDot={true}
    >
      {children}                       // <-- nội dung trang nghiệp vụ render ở đây
    </AppShell>
  );
}
```

---

## 5. Cách code một trang nghiệp vụ mới

Mỗi trang mới cần **2 file** trong `web/src/app/<role>/<trang>/`:

### Bước 1: Tạo route layout

Tạo `web/src/app/<role>/<trang>/layout.tsx` import Layout tương ứng và wrap `children`:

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

Next.js sẽ dùng layout này cho mọi `page.tsx` nằm trong cùng thư mục.

### Bước 2: Tạo trang nội dung

Tạo `web/src/app/<role>/<trang>/page.tsx`, export default component. Nội dung nghiệp vụ nằm trong vùng `ContentPanel` (được AppShell cung cấp), nên component chỉ cần trả về phần thân của trang:

```tsx
export const instant = false; // tắt prefetch cho trang này (tuỳ chọn)

export default function TaiKhoanPage() {
  return (
    <div className="flex flex-col gap-4">
      {/* Tiêu đề trang */}
      <div className="flex items-center justify-between">
        <h2 className="text-[20px] font-semibold text-[#111827]">
          Quản lý tài khoản
        </h2>
      </div>

      {/* Card nội dung */}
      <div className="rounded-card border border-[#E5E7EB] bg-white p-6">
        <p className="text-[#374151] text-sm">
          Vùng này là nội dung trang nghiệp vụ. Layout chỉ cung cấp Outlet;
          phát triển form/bảng tại đây, không sửa cấu trúc Layout.
        </p>
      </div>
    </div>
  );
}
```

Lưu ý các class spacing đã được định nghĩa sẵn trong `globals.css`:
- `--spacing-page: 32px`, `--spacing-gap: 24px`
- `--height-header: 40px`, `--height-sidebar-item: 40px`, `--height-control: 40px`

---

## 6. Cách menu trỏ tới trang mới

Menu được định nghĩa trong `web/src/configs/menu/menuConfig.ts` (`MENU_CONFIGS`). Mỗi item có:

- `key` — khóa duy nhất, dùng để tra cứu khi bấm nút.
- `label` — tên nhóm (dùng cho `aria-label`).
- `icon` — tên icon Lucide (hiển thị trên Sidebar icon-only).
- `route` — đường dẫn mặc định nếu không có con.
- `children` — các tab con (hiển thị thanh Tab nếu có).

Ví dụ thêm một mục menu cho ADMIN:

```ts
{ key: "bao-cao", label: "Báo cáo", icon: "ChartColumn", route: "/admin/bao-cao" },
```

Hoặc nếu trang có nhiều tab (như `Hệ thống`):

```ts
{
  key: "he-thong",
  label: "Hệ thống",
  icon: "Server",
  children: [
    { key: "audit-log", label: "Audit Log", route: "/admin/he-thong/audit-log" },
    { key: "sao-luu", label: "Sao lưu & Cấu hình", route: "/admin/he-thong/sao-luu" },
  ],
},
```

**Luồng xử lý khi bấm menu item** (`AppShell.handleItemClick`):
1. Tra cứu item trong `config.items` và `config.footer`.
2. Nếu `key === "dang-xuat"` -> tăng đếm, `console.log`, gọi `logout()`, về `/login`.
3. Nếu `key === "ho-so"` -> về `roleConfig.defaultRoute`.
4. Ngược lại -> lấy `getGroupDefaultRoute(item)` (dùng `item.route` hoặc `children[0].route`) và `router.push(target)`.

---

## 7. Phân quyền & Middleware

- `web/src/middleware.ts` bảo vệ prefix `/admin`, `/leader`, `/inspector` dựa vào cookie `hkdn_session`.
- Nếu chưa login -> redirect `/login?redirect=<pathname>`.
- Nếu login sai role so với prefix -> redirect `/forbidden`.
- `web/src/configs/menu/roles.ts` định nghĩa `ROLE_CONFIG` (màu nhấn, badge, `defaultRoute`, `prefix`) và `getRoleConfig(role)`.
- Trong component, dùng `useAuth()` (lấy `session`, `isAuthenticated`, `logout`, v.v.) hoặc `useRequireRole(["ADMIN"])` để kiểm tra quyền.

---

## 8. Lưu ý khi phát triển

- Tất cả trang phía client phải bắt đầu bằng `"use client"`.
- Không được sử dụng `loadAllPagesAsync`, `setPluginData`, `createImageAsync` (không được hỗ trợ trong môi trường này).
- Font chính là **Inter** (đã đăng ký qua `next/font/google` trong `layout.tsx` và `globals.css`).
- Sau khi đăng xuất, console sẽ được xóa bởi trình duyệt khi điều hướng. Nên bật **"Preserve log"** trong DevTools → Console để xem log đếm nút Đăng xuất.

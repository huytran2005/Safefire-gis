<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

---

# Safefire GIS — Web Frontend Rules (`web/`)

Áp dụng cho mã nguồn Next.js tại `web/` (kế thừa rule từ `../AGENTS.md` và tuân thủ chỉ dẫn Next.js ở trên).

## 1. Stack & Cấu hình hiện hành
- **Next.js `16.5.3`** (App Router), **React `19.3.1`**, **TypeScript `5`** (`strict: true`, alias `@/*` -> `./src/*`).
- **Tailwind CSS `4.3.3`**: cấu hình token bằng CSS-first `@import "tailwindcss";` và `@theme { ... }` trong `src/app/globals.css` (không tự ý tạo `tailwind.config.js` kiểu v3 nếu không cần).

## 2. Quy ước thư mục & Kiến trúc
- `src/app/`: App Router pages/layouts chia theo vai trò (`admin/`, `leader/`, `inspector/`, `login/`, `forbidden/`).
- `src/components/`: UI components (`common/` dùng chung như `Button`, `Input`, `RoleBadge`; `layout/` cho `AppShell`, `Sidebar`, `Header`; `<feature>/` cho component nghiệp vụ).
- `src/services/`, `src/lib/api-client.ts`, `src/types/`: lớp gọi API và kiểu dữ liệu dùng chung.
- `src/configs/menu/`, `src/routes/guards/`, `src/contexts/auth/`, `src/hooks/auth/`: cấu hình phân quyền menu, `RequireAuth`, `RoleGuard` và `AuthContext`.

## 3. Quy tắc viết code Web
- **TypeScript strict:** Không dùng `any`, `@ts-ignore`, `@ts-expect-error` để né lỗi kiểu; khai báo type rõ ràng trong `src/types/`.
- **Gọi API tập trung:** Dùng `apiFetch<T>` trong `src/lib/api-client.ts` và kiểu `ApiResponse<T>` / `GeoPoint` trong `src/types/api.ts`; không rải `fetch(...)` thô trực tiếp trong JSX component.
- **Design tokens:** Tái sử dụng token đã định nghĩa trong `src/app/globals.css` (`--color-bg`, `--color-surface`, `--color-accent-admin`, `--color-accent-leader`, `--color-accent-inspector`, `--radius-*`, `--spacing-*`) và component trong `src/components/common/` thay vì hardcode màu hex/style trùng lặp.
- **Server vs Client Component:** Mặc định dùng Server Component trong `src/app/`; chỉ thêm `"use client"` cho component thực sự cần state, hook trình duyệt hoặc event handler.
- **Lưu ý Auth demo:** `src/services/auth.service.ts` hiện có luồng mock `DEMO_ACCOUNTS` chờ tích hợp `/api/v1/auth/login` — không xóa chú thích chuyển giao hoặc làm vỡ contract `Session` / `Role`.


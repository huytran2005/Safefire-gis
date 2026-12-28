import type { Role } from "@/configs/menu/roles";
import type { IconName } from "@/components/layout/icons";

export interface MenuTab {
  key: string;
  label: string;
  route: string;
}

export interface MenuItem {
  key: string;
  label: string; // tên nhóm (dùng aria-label, không hiển thị trong Sidebar icon-only)
  icon: IconName; // tên icon Lucide
  route?: string; // đường dẫn mặc định của nhóm (nếu không có con)
  children?: MenuTab[]; // các màn hình con, hiển thị dưới dạng Tab
}

export interface MenuConfig {
  role: Role;
  items: MenuItem[];
  footer: MenuItem[];
}

/**
 * Cấu hình menu theo vai trò.
 * Thứ tự, tên chức năng, icon tuân thủ tài liệu "BẢNG CHI TIẾT ROLE & MENU CHỨC NĂNG".
 * Sidebar chỉ hiển thị icon; nhãn nhóm dùng cho aria-label và cấu hình.
 */
export const MENU_CONFIGS: Record<Role, MenuConfig> = {
  ADMIN: {
    role: "ADMIN",
    items: [
      { key: "nguoi-dung", label: "Người dùng", icon: "Users", route: "/admin/tai-khoan", children: [{ key: "quan-ly-tai-khoan", label: "Quản lý tài khoản", route: "/admin/tai-khoan" }] },
      { key: "phan-quyen", label: "Phân quyền", icon: "ShieldCheck", route: "/admin/phan-quyen" },
      { key: "danh-muc", label: "Danh mục", icon: "List", route: "/admin/danh-muc" },
      { key: "bieu-mau", label: "Biểu mẫu", icon: "ClipboardList", route: "/admin/bieu-mau" },
      { key: "ha-tang-gis", label: "Hạ tầng GIS", icon: "MapPin", route: "/admin/ha-tang-gis" },
      {
        key: "he-thong",
        label: "Hệ thống",
        icon: "Server",
        children: [
          { key: "audit-log", label: "Audit Log", route: "/admin/he-thong/audit-log" },
          { key: "sao-luu", label: "Sao lưu & Cấu hình", route: "/admin/he-thong/sao-luu" },
        ],
      },
    ],
    footer: [
      { key: "ho-so", label: "Hồ sơ & Đổi MK", icon: "UserCog" },
      { key: "dang-xuat", label: "Đăng xuất", icon: "LogOut" },
    ],
  },
  LEADER: {
    role: "LEADER",
    items: [
      { key: "tong-quan", label: "Tổng quan", icon: "LayoutDashboard", route: "/leader/dashboard" },
      { key: "ban-do-so", label: "Bản đồ số", icon: "Map", route: "/leader/ban-do-so" },
      { key: "co-so-pccc", label: "Cơ sở PCCC", icon: "Building2", route: "/leader/co-so-pccc" },
      { key: "ke-hoach", label: "Kế hoạch", icon: "CalendarCheck", route: "/leader/ke-hoach" },
      { key: "kiem-tra", label: "Kiểm tra", icon: "ClipboardCheck", route: "/leader/kiem-tra" },
      { key: "vi-pham", label: "Vi phạm", icon: "TriangleAlert", route: "/leader/vi-pham" },
      { key: "bao-cao", label: "Báo cáo", icon: "ChartColumn", route: "/leader/bao-cao" },
    ],
    footer: [
      { key: "ho-so", label: "Hồ sơ & Đổi MK", icon: "UserCog" },
      { key: "dang-xuat", label: "Đăng xuất", icon: "LogOut" },
    ],
  },
  INSPECTOR: {
    role: "INSPECTOR",
    items: [
      { key: "ban-do", label: "Bản đồ", icon: "Map", route: "/inspector/ban-do" },
      {
        key: "co-so",
        label: "Cơ sở",
        icon: "Building2",
        children: [
          { key: "quan-ly-co-so", label: "Quản lý cơ sở", route: "/inspector/co-so" },
          { key: "danh-gia-nguy-hiem", label: "Đánh giá nguy hiểm", route: "/inspector/co-so/danh-gia-nguy-hiem" },
          { key: "thiet-bi-pccc", label: "Thiết bị PCCC", route: "/inspector/co-so/thiet-bi-pccc" },
        ],
      },
      { key: "ke-hoach", label: "Kế hoạch", icon: "CalendarCheck", route: "/inspector/ke-hoach" },
      { key: "vi-pham", label: "Vi phạm", icon: "TriangleAlert", route: "/inspector/vi-pham" },
      { key: "bao-cao", label: "Báo cáo", icon: "ChartColumn", route: "/inspector/bao-cao" },
    ],
    footer: [
      { key: "ho-so", label: "Hồ sơ & Đổi MK", icon: "UserCog" },
      { key: "dang-xuat", label: "Đăng xuất", icon: "LogOut" },
    ],
  },
};

export function getMenuConfig(role: Role): MenuConfig {
  return MENU_CONFIGS[role];
}

/**
 * Tìm đường dẫn mặc định của một nhóm menu (dùng khi chưa chọn tab con nào).
 */
export function getGroupDefaultRoute(item: MenuItem): string | undefined {
  if (item.route) return item.route;
  if (item.children && item.children.length > 0) return item.children[0].route;
  return undefined;
}

/**
 * Kiểm tra một nhóm menu đang active dựa trên pathname hiện tại.
 */
export function isItemActive(item: MenuItem, pathname: string): boolean {
  const routes: string[] = [];
  if (item.route) routes.push(item.route);
  if (item.children) routes.push(...item.children.map((c) => c.route));
  return routes.some((r) => pathname === r || pathname.startsWith(r + "/"));
}

/**
 * Lấy tab con đang active.
 */
export function getActiveTab(item: MenuItem | undefined, pathname: string): MenuTab | undefined {
  if (!item?.children) return undefined;
  return item.children.find((c) => pathname === c.route || pathname.startsWith(c.route + "/"));
}

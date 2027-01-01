import type { Metadata } from "next";
import FacilityManagement from "@/components/facilities/FacilityManagement";

export const instant = false;

export const metadata: Metadata = {
  title: "Quản lý cơ sở · Hệ thống PCCC",
  description:
    "Tra cứu, lọc, thêm/sửa hồ sơ cơ sở PCCC và nhập danh bạ từ Excel dành cho Cán bộ kiểm tra.",
};

export default function InspectorFacilitiesPage() {
  return <FacilityManagement role="INSPECTOR" />;
}

import type { Metadata } from "next";
import FacilityManagement from "@/components/facilities/FacilityManagement";

export const instant = false;

export const metadata: Metadata = {
  title: "Cơ sở PCCC · Hệ thống PCCC",
  description:
    "Quản lý danh bạ, tra cứu và theo dõi hồ sơ cơ sở thuộc diện quản lý PCCC dành cho Lãnh đạo.",
};

export default function LeaderFacilitiesPage() {
  return <FacilityManagement role="LEADER" />;
}

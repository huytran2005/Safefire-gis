import type { Metadata } from "next";
import RbacManagement from "@/components/admin/rbac/RbacManagement";

export const metadata: Metadata = {
  title: "Phân quyền · Hệ thống PCCC",
  description: "Quản lý ma trận phân quyền theo vai trò.",
};

export default function PhanQuyenPage() {
  return <RbacManagement />;
}
import type { Metadata } from "next";
import AuditLogTab from "@/components/admin/system/audit-log/AuditLogTab";

export const metadata: Metadata = {
  title: "Nhật ký hoạt động · Hệ thống PCCC",
  description: "Theo dõi lịch sử hoạt động của người dùng trong hệ thống PCCC.",
};

export default function AuditLogPage() {
  return <AuditLogTab />;
}

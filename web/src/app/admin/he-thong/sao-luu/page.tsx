import type { Metadata } from "next";
import BackupSettingsTab from "@/components/admin/system/backup/BackupSettingsTab";

export const metadata: Metadata = {
  title: "Sao lưu & Cấu hình · Hệ thống PCCC",
  description: "Quản lý sao lưu và cấu hình hệ thống PCCC.",
};

export default function BackupPage() {
  return <BackupSettingsTab />;
}

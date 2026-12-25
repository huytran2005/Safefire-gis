"use client";

import { useState } from "react";
import AuditLogTab from "@/components/admin/system/audit-log/AuditLogTab";
import BackupSettingsTab from "@/components/admin/system/backup/BackupSettingsTab";

type SystemTab = "audit" | "backup";

export default function SystemManagement() {
  const [activeTab, setActiveTab] = useState<SystemTab>("audit");

  const tabs: { id: SystemTab; label: string }[] = [
    { id: "audit", label: "Nhật ký hoạt động" },
    { id: "backup", label: "Sao lưu & Cấu hình" },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="border-b border-[#E5E7EB]">
        <div className="flex flex-wrap gap-6">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative pb-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "text-[#6D28D9]"
                    : "text-[#6B7280] hover:text-[#374151]"
                }`}
              >
                {tab.label}

                {isActive && (
                  <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-[#6D28D9]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === "audit" ? <AuditLogTab /> : <BackupSettingsTab />}
    </div>
  );
}
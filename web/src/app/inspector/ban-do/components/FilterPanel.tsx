"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Check, Filter } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/common/Input";
import { cn } from "@/lib/utils";
import {
  STATUS_CONFIG,
  DISTRICTS,
  WARDS_BY_DISTRICT,
  FACILITY_TYPES,
  MAP_STATS,
  type FilterKey,
  type Status,
} from "@/app/inspector/ban-do/data/gis-data";

export interface FilterPanelProps {
  collapsed: boolean;
  onToggle: () => void;
  district: string;
  ward: string;
  type: string;
  status: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onChange: (key: FilterKey, value: string) => void;
  onApply: () => void;
  onReset: () => void;
}

const STATUS_OPTIONS: { key: Status; label: string }[] = [
  { key: "safe", label: "Đạt chuẩn / An toàn" },
  { key: "warning", label: "Cảnh báo / Sắp hết hạn" },
  { key: "violation", label: "Vi phạm / Sự cố" },
];

type StatusColor = Record<Status, string>;

const STATUS_DOT: StatusColor = {
  safe: STATUS_CONFIG.safe.dot,
  warning: STATUS_CONFIG.warning.dot,
  violation: STATUS_CONFIG.violation.dot,
};

const statColor = (s: Status) => {
  switch (s) {
    case "safe":
      return "text-[#16A34A] border-[#16A34A] bg-[#EFF6FF]";
    case "warning":
      return "text-[#D97706] border-[#D97706] bg-[#FBEFDA]";
    case "violation":
      return "text-[#DC2626] border-[#DC2626] bg-[#FEF2F2]";
    default:
      return "text-[#374151] border-[#E5E7EB] bg-[#F9FAFB]";
  }
};

export const FilterPanel: React.FC<FilterPanelProps> = ({
  collapsed,
  onToggle,
  district,
  ward,
  type,
  status,
  searchQuery,
  onSearchChange,
  onChange,
  onApply,
  onReset,
}) => {
  const wards = WARDS_BY_DISTRICT[district] || ["Tất cả Phường/Xã"];
  const width = collapsed ? "3rem" : "17.5rem";

  const handleToggle = () => onToggle();

  return (
    <aside
      className={cn(
        "relative flex h-full flex-col border border-[#E5E7EB] bg-white rounded-8 overflow-hidden",
        "transition-[width] duration-300 ease-in-out",
      )}
      style={{ width }}
      aria-label={collapsed ? "Bộ lọc (đã thu gọn)" : "Bộ lọc"}
    >
      {/* Thanh tiêu đề + nút toggle luôn hiển thị */}
      <div className="flex items-center justify-between px-3 py-3 border-b border-[#E5E7EB] bg-[#F9FAFB] shrink-0">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-[#2563EB]" />
            <h3 className="text-[#111827] font-semibold text-sm">Bộ lọc</h3>
          </div>
        )}
        <button
          onClick={handleToggle}
          aria-label={collapsed ? "Mở rộng bộ lọc" : "Thu gọn bộ lọc"}
          className="p-1.5 text-[#2563EB] hover:bg-[#EFF6FF] rounded-[6px] transition-colors shrink-0"
          title={collapsed ? "Mở rộng bộ lọc" : "Thu gọn bộ lọc"}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Nội dung panel: trượt vào/ra cùng với độ rộng */}
      <div
        className="overflow-hidden transition-all duration-300 ease-in-out"
        style={{
          maxHeight: collapsed ? 0 : 2000,
          opacity: collapsed ? 0 : 1,
          pointerEvents: collapsed ? "none" : "auto",
        }}
      >
        <div className="p-5 space-y-5">
          {/* Thống kê trạng thái */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "An toàn", value: MAP_STATS.safe, status: "safe" as Status },
              { label: "Cảnh báo", value: MAP_STATS.warning, status: "warning" as Status },
              { label: "Vi phạm", value: MAP_STATS.violation, status: "violation" as Status },
              { label: "Trụ nước", value: MAP_STATS.hydrant, status: null as unknown as Status },
            ].map((item) => (
              <div
                key={item.label}
                className={cn(
                  "flex items-center gap-2.5 rounded-[6px] border p-3 text-xs font-medium",
                  item.status === null
                    ? "border-[#E5E7EB] bg-[#F9FAFB] text-[#374151]"
                    : statColor(item.status),
                )}
              >
                <div className="flex-1">{item.label}</div>
                <div className="font-semibold">{item.value}</div>
              </div>
            ))}
          </div>

          {/* Ô tìm kiếm */}
          <div className="space-y-2">
            <label className="block text-[#374151] text-xs font-medium">
              Tìm tên cơ sở, mã, địa chỉ
            </label>
            <Input
              placeholder="Tìm tên cơ sở, mã, địa chỉ..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full"
            />
          </div>

          {/* Trạng thái an toàn PCCC */}
          <div className="space-y-2">
            <label className="block text-[#374151] text-xs font-medium">
              Trạng thái an toàn PCCC
            </label>
            <div className="grid grid-cols-1 gap-1.5">
              {STATUS_OPTIONS.map((opt) => {
                const isSelected = status === opt.key;
                return (
                  <button
                    key={opt.key}
                    onClick={() => onChange("status", isSelected ? "" : opt.key)}
                    aria-pressed={isSelected}
                    className={cn(
                      "flex items-center gap-2.5 w-full py-2.5 px-3 rounded-[6px] text-left text-sm transition-colors border",
                      isSelected
                        ? "border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]"
                        : "border-[#E5E7EB] bg-white text-[#374151] hover:bg-[#F9FAFB]",
                    )}
                  >

                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quận / Huyện */}
          <FilterField
            label="Quận / Huyện"
            value={district}
            options={DISTRICTS}
            onChange={(v) => onChange("district", v)}
          />
          {/* Phường / Xã */}
          <FilterField
            label="Phường / Xã"
            value={ward}
            options={wards}
            onChange={(v) => onChange("ward", v)}
            disabled={district === "Tất cả Quận/Huyện"}
          />
          {/* Loại hình cơ sở */}
          <FilterField
            label="Loại hình cơ sở"
            value={type}
            options={FACILITY_TYPES}
            onChange={(v) => onChange("type", v)}
          />
        </div>

      </div>
    </aside>
  );
};

interface FilterFieldProps {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  disabled?: boolean;
}

const FilterField: React.FC<FilterFieldProps> = ({
  label,
  value,
  options,
  onChange,
  disabled = false,
}) => {
  return (
    <div className="space-y-2">
      <label className={cn("block text-[#374151] text-xs font-medium", disabled && "text-[#9CA3AF]")}>
        {label}
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className={cn(
            "w-full h-[40px] pl-3 pr-9 rounded-[6px] border border-[#E5E7EB] bg-white text-[#111827] text-sm focus:border-2 focus:border-[#2563EB] focus-visible:ring-0 disabled:bg-[#F3F4F6] disabled:text-[#9CA3AF] cursor-pointer appearance-none",
            disabled && "cursor-not-allowed",
          )}
        >
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <ChevronRight className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#9CA3AF] pointer-events-none rotate-90" />
      </div>
    </div>
  );
};

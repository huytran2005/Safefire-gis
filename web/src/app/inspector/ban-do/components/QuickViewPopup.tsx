"use client";

import * as React from "react";
import { X, MapPin, ExternalLink } from "lucide-react";
import { Button } from "@/components/common/Button";
import { cn } from "@/lib/utils";
import { STATUS_CONFIG, type Facility } from "@/app/inspector/ban-do/data/gis-data";

export interface QuickViewPopupProps {
  facility: Facility | null;
  onClose: () => void;
  onViewDetail: (facility: Facility) => void;
  open: boolean;
}

const isOverdue = (nextInspection: string): boolean => {
  const [d, m, y] = nextInspection.split("/").map(Number);
  const due = new Date(y, m - 1, d);
  due.setHours(23, 59, 59, 999);
  return due < new Date();
};

export const QuickViewPopup: React.FC<QuickViewPopupProps> = ({
  facility,
  onClose,
  onViewDetail,
  open,
}) => {
  if (!open || !facility) return null;

  const status = STATUS_CONFIG[facility.status];
  const overdue = isOverdue(facility.nextInspection);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-[1.5rem] pointer-events-none"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 z-50 bg-black/40 backdrop-blur-sm pointer-events-auto"
        onClick={onClose}
      />
      {/* Card */}
      <div
        className="z-[60] pointer-events-auto flex w-full max-w-[26rem] flex-col rounded-[12px] border border-[#E5E7EB] bg-white shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-label="Xem nhanh cơ sở"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E7EB]">
          <h2 className="text-[#111827] font-semibold text-sm">Xem nhanh</h2>
          <button
            onClick={onClose}
            aria-label="Đóng"
            className="p-1.5 text-[#374151] hover:text-[#111827] rounded hover:bg-[#F9FAFB] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Tên */}
          <div className="space-y-1">
            <p className="text-[#111827] font-semibold text-base">Tên cơ sở</p>
            <p className="text-[#374151] text-sm">{facility.name}</p>
          </div>

          {/* Mã cơ sở */}
          <div className="flex items-center gap-2.5 space-y-0">
            <MapPin className="h-4 w-4 text-[#374151]" />
            <div className="flex-1">
              <p className="text-[#111827] text-[11px] font-medium uppercase tracking-tighter">Mã cơ sở</p>
              <p className="text-[#111827] text-sm font-mono">{facility.code}</p>
            </div>
          </div>

          {/* Địa chỉ */}
          <div className="space-y-1">
            <p className="text-[#111827] text-[11px] font-medium uppercase tracking-tighter">Địa chỉ</p>
            <p className="text-[#374151] text-sm">{facility.address}</p>
          </div>

          {/* Hạn kiểm tra */}
          <div className="space-y-1">
            <p className="text-[#111827] text-[11px] font-medium uppercase tracking-tighter">Hạn kiểm tra</p>
            <p
              className={cn(
                "text-sm font-semibold",
                overdue
                  ? "text-[#DC2626]"
                  : facility.status === "safe"
                    ? "text-[#16A34A]"
                    : "text-[#D97706]",
              )}
            >
              {facility.nextInspection} {overdue && "(Quá hạn)"}
            </p>
          </div>

          {/* Trạng thái */}
          <div className="flex items-center gap-2">
            <div
              className="w-[10px] h-[10px] rounded-full border border-current"
              style={{ borderColor: status.dot, backgroundColor: status.dot }}
            />
            <span className={cn("text-sm font-medium", `text-${status.color === "#16A34A" ? "green" : status.color === "#D97706" ? "orange" : "red"}-600`)}>
              {status.label}
            </span>
          </div>
        </div>

        <div className="px-5 pb-4 border-t border-[#E5E7EB]">
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={onClose} className="flex-1">
              Đóng
            </Button>
            <Button
              size="sm"
              onClick={() => onViewDetail(facility)}
              className="flex-1"
            >
              <ExternalLink className="h-3.5 w-3.5 mr-2" />
              Xem chi tiết
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

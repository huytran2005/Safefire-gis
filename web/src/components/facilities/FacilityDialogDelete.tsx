"use client";

import { useEffect } from "react";
import { AlertTriangle, LoaderCircle, Trash2, X } from "lucide-react";
import { Button } from "@/components/common/Button";
import type { Facility } from "@/types/facility";

export interface DeleteFacilityDialogProps {
  facility: Facility | null;
  isOpen: boolean;
  isLoading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function DeleteFacilityDialog({
  facility,
  isOpen,
  isLoading = false,
  onCancel,
  onConfirm,
}: DeleteFacilityDialogProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isLoading) onCancel();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isLoading, onCancel]);

  if (!isOpen || !facility) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-facility-title"
      aria-describedby="delete-facility-description"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isLoading) onCancel();
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#111827]/50 p-4 backdrop-blur-[1px]"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-2xl">
        <div className="flex items-start gap-3 px-5 pb-4 pt-5 sm:px-6">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FEF2F2] text-[#DC2626]">
            <AlertTriangle size={20} />
          </div>
          <div className="min-w-0 flex-1">
            <h2 id="delete-facility-title" className="text-base font-semibold text-[#111827]">
              Xác nhận xóa cơ sở
            </h2>
            <p id="delete-facility-description" className="mt-1 text-sm leading-6 text-[#6B7280]">
              Bạn có chắc chắn muốn xóa cơ sở này khỏi danh bạ không?
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            aria-label="Đóng hộp thoại"
            className="rounded-md p-1 text-[#9CA3AF] hover:bg-[#F3F4F6] hover:text-[#374151] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mx-5 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3 sm:mx-6">
          <p className="break-words text-sm font-semibold text-[#111827]">{facility.name}</p>
          <p className="mt-1 font-mono text-xs text-[#6B7280]">Mã cơ sở: {facility.facilityCode}</p>
        </div>

        <div className="mx-5 mt-3 flex items-start gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2.5 text-xs leading-5 text-[#B91C1C] sm:mx-6">
          <AlertTriangle size={15} className="mt-0.5 shrink-0" />
          <p>Thao tác này không thể hoàn tác. Thông tin cơ sở sẽ bị xóa khỏi danh sách hiện tại.</p>
        </div>

        <div className="mt-5 flex justify-end gap-2 border-t border-[#E5E7EB] bg-[#F9FAFB] px-5 py-3 sm:px-6">
          <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
            Hủy
          </Button>
          <Button type="button" variant="danger" onClick={onConfirm} loading={isLoading} className="gap-2">
            {!isLoading && <Trash2 size={15} />}
            {isLoading ? "Đang xóa..." : "Xác nhận xóa"}
          </Button>
        </div>
      </div>
    </div>
  );
}

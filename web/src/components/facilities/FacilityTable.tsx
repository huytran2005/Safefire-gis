"use client";

import {
  AlertCircle,
  AlertTriangle,
  Building2,
  ChevronLeft,
  ChevronRight,
  Eye,
  GitBranch,
  Pencil,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/common/Button";
import { cn } from "@/lib/utils";
import type { AppendixCategory, Facility, SafetyStatus } from "@/types/facility";

export interface FacilityTableProps {
  items: Facility[];
  total: number;
  page: number;
  pageSize: number;
  isLoading?: boolean;
  error?: string | null;
  canManage?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onView: (facility: Facility) => void;
  onEdit: (facility: Facility) => void;
  onDelete: (facility: Facility) => void;
  onRetry?: () => void;
}

const SAFETY_STATUS_META: Record<
  SafetyStatus,
  { label: string; className: string }
> = {
  SAFE: {
    label: "An toàn",
    className: "bg-[#D1FAE5] text-[#047857]",
  },
  PENDING_INSPECTION: {
    label: "Chờ kiểm tra",
    className: "bg-[#FEF3C7] text-[#B45309]",
  },
  VIOLATION: {
    label: "Đang vi phạm",
    className: "bg-[#FEE2E2] text-[#B91C1C]",
  },
};

const APPENDIX_LABEL_MAP: Record<AppendixCategory, string> = {
  PHU_LUC_I: "Phụ lục I",
  PHU_LUC_II: "Phụ lục II",
  PHU_LUC_III: "Phụ lục III",
  PHU_LUC_IV: "Phụ lục IV",
};

export function renderSafetyBadge(status: SafetyStatus) {
  const meta = SAFETY_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium",
        meta.className
      )}
    >
      {meta.label}
    </span>
  );
}

export function formatAppendixLabel(
  category?: AppendixCategory | null
): string {
  if (!category) return "Chưa phân loại";
  return APPENDIX_LABEL_MAP[category];
}

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "—";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function buildPageNumbers(
  currentPage: number,
  totalPages: number
): (number | "...")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: (number | "...")[] = [1];
  if (currentPage > 3) pages.push("...");

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);
  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }

  if (currentPage < totalPages - 2) pages.push("...");
  pages.push(totalPages);
  return pages;
}

export default function FacilityTable({
  items,
  total,
  page,
  pageSize,
  isLoading = false,
  error = null,
  canManage = true,
  onPageChange,
  onPageSizeChange,
  onView,
  onEdit,
  onDelete,
  onRetry,
}: FacilityTableProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIndex = total === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIndex = Math.min(safePage * pageSize, total);
  const pageNumbers = buildPageNumbers(safePage, totalPages);

  return (
    <div className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1040px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
              <th className="px-4 py-3">Mã / Tên cơ sở</th>
              <th className="px-4 py-3">Loại hình</th>
              <th className="px-4 py-3">Địa bàn & Địa chỉ</th>
              <th className="px-4 py-3">Người liên hệ</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-center">Thao tác</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#E5E7EB]">
            {isLoading &&
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={`skeleton-${idx}`} className="animate-pulse">
                  <td className="px-4 py-3.5">
                    <div className="h-3.5 w-20 rounded bg-[#E5E7EB]" />
                    <div className="mt-2 h-4 w-52 rounded bg-[#F3F4F6]" />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="h-4 w-36 rounded bg-[#E5E7EB]" />
                    <div className="mt-2 h-5 w-20 rounded-full bg-[#F3F4F6]" />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="h-4 w-36 rounded bg-[#E5E7EB]" />
                    <div className="mt-2 h-3.5 w-52 rounded bg-[#F3F4F6]" />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="h-4 w-28 rounded bg-[#E5E7EB]" />
                    <div className="mt-2 h-3.5 w-24 rounded bg-[#F3F4F6]" />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="h-6 w-24 rounded-full bg-[#E5E7EB]" />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="mx-auto h-7 w-24 rounded bg-[#F3F4F6]" />
                  </td>
                </tr>
              ))}

            {!isLoading && error && (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center">
                  <div className="mx-auto flex max-w-md flex-col items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FEE2E2] text-[#DC2626]">
                      <AlertCircle size={22} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#111827]">
                        Không thể tải danh sách cơ sở
                      </p>
                      <p className="mt-1 text-sm text-[#6B7280]">{error}</p>
                    </div>
                    {onRetry && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={onRetry}
                        className="gap-1.5"
                      >
                        <RotateCcw size={14} />
                        Thử lại
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            )}

            {!isLoading && !error && items.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-14 text-center">
                  <div className="mx-auto flex max-w-md flex-col items-center gap-2">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F3F4F6] text-[#9CA3AF]">
                      <Building2 size={22} />
                    </div>
                    <p className="text-sm font-medium text-[#374151]">
                      Không tìm thấy cơ sở PCCC phù hợp
                    </p>
                    <p className="text-xs text-[#6B7280]">
                      Hãy thử đổi từ khóa tìm kiếm hoặc xóa bớt tiêu chí lọc.
                    </p>
                  </div>
                </td>
              </tr>
            )}

            {!isLoading &&
              !error &&
              items.map((facility) => {
                const primaryContact =
                  facility.contacts.find((c) => c.isPrimary) ??
                  facility.contacts[0];

                return (
                  <tr
                    key={facility.id}
                    className="align-top transition-colors hover:bg-[#FAFAFC]"
                  >
                    <td className="px-4 py-3">
                      <span className="inline-block rounded bg-[#F3F4F6] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#4B5563]">
                        {facility.facilityCode}
                      </span>
                      <button
                        type="button"
                        onClick={() => onView(facility)}
                        className="mt-1 block text-left text-sm font-semibold text-[#111827] hover:text-[#2563EB] hover:underline"
                      >
                        {facility.name}
                      </button>

                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        {facility.parentFacilityName && (
                          <span className="inline-flex items-center gap-1 rounded bg-[#EFF6FF] px-1.5 py-0.5 text-[11px] font-medium text-[#1D4ED8]">
                            <GitBranch size={11} />
                            Thuộc: {facility.parentFacilityName}
                          </span>
                        )}
                        {facility.needsLegalUpdate && (
                          <span className="inline-flex items-center gap-1 rounded bg-[#FEF3C7] px-1.5 py-0.5 text-[11px] font-medium text-[#B45309]">
                            <AlertTriangle size={11} />
                            Cần cập nhật pháp lý
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <p className="text-sm text-[#374151]">
                        {facility.facilityTypeName}
                      </p>
                      <span className="mt-1 inline-flex rounded border border-[#E5E7EB] bg-[#F9FAFB] px-2 py-0.5 text-xs font-medium text-[#4B5563]">
                        {formatAppendixLabel(facility.appendixCategory)}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-[#111827]">
                        {facility.administrativeUnitName}
                      </p>
                      <p className="mt-0.5 max-w-[260px] text-xs text-[#6B7280]">
                        {facility.address}
                      </p>
                    </td>

                    <td className="px-4 py-3">
                      {primaryContact ? (
                        <>
                          <p className="text-sm font-medium text-[#111827]">
                            {primaryContact.fullName}
                          </p>
                          <p className="mt-0.5 text-xs text-[#6B7280]">
                            {primaryContact.phone || "Chưa có SĐT"}
                          </p>
                        </>
                      ) : (
                        <span className="text-xs text-[#9CA3AF]">
                          Chưa cập nhật
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      <div>{renderSafetyBadge(facility.safetyStatus)}</div>
                      {facility.nextInspectionDueDate && (
                        <p className="mt-1.5 text-xs text-[#6B7280]">
                          Hạn KT: {formatDate(facility.nextInspectionDueDate)}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => onView(facility)}
                          title="Xem chi tiết"
                          aria-label={`Xem chi tiết ${facility.name}`}
                          className="rounded-md p-2 text-[#2563EB] transition-colors hover:bg-[#DBEAFE]"
                        >
                          <Eye size={16} />
                        </button>
                        {canManage && (
                          <>
                            <button
                              type="button"
                              onClick={() => onEdit(facility)}
                              title="Chỉnh sửa"
                              aria-label={`Chỉnh sửa ${facility.name}`}
                              className="rounded-md p-2 text-[#4B5563] transition-colors hover:bg-[#F3F4F6] hover:text-[#111827]"
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDelete(facility)}
                              title="Xóa cơ sở"
                              aria-label={`Xóa ${facility.name}`}
                              className="rounded-md p-2 text-[#DC2626] transition-colors hover:bg-[#FEE2E2]"
                            >
                              <Trash2 size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-xs text-[#6B7280]">
            Hiển thị{" "}
            <span className="font-medium text-[#111827]">
              {startIndex}–{endIndex}
            </span>{" "}
            trong{" "}
            <span className="font-medium text-[#111827]">{total}</span> cơ sở
          </p>
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            aria-label="Số dòng mỗi trang"
            className="h-8 rounded-md border border-[#E5E7EB] bg-white px-2 text-xs text-[#374151] outline-none focus:border-[#2563EB]"
          >
            <option value={10}>10 / trang</option>
            <option value={20}>20 / trang</option>
            <option value={50}>50 / trang</option>
          </select>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={safePage <= 1 || isLoading}
            onClick={() => onPageChange(Math.max(1, safePage - 1))}
            aria-label="Trang trước"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] text-[#374151] transition-colors hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={16} />
          </button>

          {pageNumbers.map((num, idx) =>
            num === "..." ? (
              <span
                key={`ellipsis-${idx}`}
                className="px-1.5 text-xs text-[#9CA3AF]"
              >
                …
              </span>
            ) : (
              <button
                key={num}
                type="button"
                disabled={isLoading}
                onClick={() => onPageChange(num)}
                aria-current={num === safePage ? "page" : undefined}
                className={cn(
                  "inline-flex h-8 min-w-8 items-center justify-center rounded-md border px-2 text-xs font-medium transition-colors",
                  num === safePage
                    ? "border-[#2563EB] bg-[#2563EB] text-white"
                    : "border-[#E5E7EB] bg-white text-[#374151] hover:bg-[#F9FAFB]"
                )}
              >
                {num}
              </button>
            )
          )}

          <button
            type="button"
            disabled={safePage >= totalPages || isLoading}
            onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
            aria-label="Trang sau"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] text-[#374151] transition-colors hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

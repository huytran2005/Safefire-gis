"use client";

import { useEffect, type ReactNode } from "react";
import {
  AlertTriangle,
  Building2,
  GitBranch,
  Mail,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { Button } from "@/components/common/Button";
import { formatAppendixLabel, renderSafetyBadge } from "./FacilityTable";
import type { Facility } from "@/types/facility";

export interface FacilityDetailModalProps {
  facility: Facility | null;
  isOpen: boolean;
  canManage?: boolean;
  onClose: () => void;
  onEdit?: (facility: Facility) => void;
}

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "—";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium text-[#6B7280]">{label}</p>
      <div className="mt-1 break-words text-sm text-[#111827]">
        {value ?? "—"}
      </div>
    </div>
  );
}

export default function FacilityDetailModal({
  facility,
  isOpen,
  canManage = true,
  onClose,
  onEdit,
}: FacilityDetailModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !facility) return null;

  const hasCoordinates =
    facility.latitude !== null &&
    facility.latitude !== undefined &&
    facility.longitude !== null &&
    facility.longitude !== undefined;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="facility-detail-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[1px]"
    >
      <div className="flex w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E7EB] px-6 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="facility-detail-modal-title"
                className="text-lg font-semibold text-[#111827]"
              >
                Chi tiết cơ sở PCCC
              </h2>
              {renderSafetyBadge(facility.safetyStatus)}
            </div>
            <p className="mt-1 text-xs text-[#6B7280]">
              <span className="font-mono font-medium text-[#374151]">
                {facility.facilityCode}
              </span>{" "}
              · Thông tin cơ sở đang theo dõi
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại chi tiết"
            className="rounded-md p-1.5 text-[#6B7280] transition-colors hover:bg-[#F3F4F6] hover:text-[#111827]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="flex max-h-[75vh] flex-col gap-5 overflow-y-auto px-6 py-5">
          {facility.needsLegalUpdate && (
            <div className="flex items-start gap-3 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3">
              <AlertTriangle
                size={18}
                className="mt-0.5 shrink-0 text-[#D97706]"
              />
              <div>
                <p className="text-sm font-semibold text-[#92400E]">
                  Cần cập nhật hồ sơ pháp lý
                </p>
                <p className="mt-0.5 text-xs text-[#B45309]">
                  Cơ sở được gắn cờ thay đổi thông tin thực tế (đổi tên hoặc
                  chủ sở hữu) tại hiện trường, cần rà soát cập nhật hồ sơ.
                </p>
              </div>
            </div>
          )}

          {/* 1. Thông tin hành chính */}
          <section className="rounded-lg border border-[#E5E7EB] p-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#111827]">
              <Building2 size={16} className="text-[#2563EB]" />
              Thông tin hành chính
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InfoRow
                label="Tên cơ sở"
                value={
                  <span className="font-medium">{facility.name}</span>
                }
              />
              <InfoRow
                label="Mã cơ sở"
                value={
                  <span className="font-mono">{facility.facilityCode}</span>
                }
              />
              <InfoRow
                label="Mã số thuế"
                value={facility.taxCode || "Chưa cập nhật"}
              />
              <InfoRow
                label="Loại hình cơ sở"
                value={facility.facilityTypeName}
              />
              <InfoRow
                label="Loại hình kinh tế"
                value={facility.economicType || "Chưa cập nhật"}
              />
              {facility.parentFacilityName && (
                <InfoRow
                  label="Cơ sở / Tòa nhà cha"
                  value={
                    <span className="inline-flex items-center gap-1 rounded bg-[#EFF6FF] px-2 py-0.5 text-xs font-medium text-[#1D4ED8]">
                      <GitBranch size={12} />
                      {facility.parentFacilityName}
                    </span>
                  }
                />
              )}
            </div>
          </section>

          {/* 2. Địa bàn & Tọa độ GPS */}
          <section className="rounded-lg border border-[#E5E7EB] p-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#111827]">
              <MapPin size={16} className="text-[#2563EB]" />
              Địa bàn & Tọa độ GPS
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <InfoRow label="Địa chỉ chi tiết" value={facility.address} />
              </div>
              <InfoRow
                label="Địa bàn hành chính"
                value={facility.administrativeUnitName}
              />
              <InfoRow
                label="Đơn vị quản lý PCCC"
                value={facility.organizationName || "Chưa phân công"}
              />
              <InfoRow
                label="Tọa độ GPS (Vĩ độ, Kinh độ)"
                value={
                  hasCoordinates ? (
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#111827]">
                      <MapPin size={14} className="text-[#DC2626]" />
                      {facility.latitude}, {facility.longitude}
                    </span>
                  ) : (
                    "Chưa cập nhật tọa độ"
                  )
                }
              />
            </div>
          </section>

          {/* 3. Nghiệp vụ PCCC (Nghị định 136) */}
          <section className="rounded-lg border border-[#E5E7EB] p-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#111827]">
              <ShieldCheck size={16} className="text-[#2563EB]" />
              Nghiệp vụ PCCC (Nghị định 136)
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <InfoRow
                label="Phụ lục áp dụng"
                value={formatAppendixLabel(facility.appendixCategory)}
              />
              <InfoRow
                label="Diện tích / Khối tích"
                value={
                  facility.areaOrVolume !== null &&
                  facility.areaOrVolume !== undefined
                    ? `${facility.areaOrVolume.toLocaleString("vi-VN")} m²`
                    : "Chưa cập nhật"
                }
              />
              <InfoRow
                label="Chu kỳ kiểm tra"
                value={
                  facility.inspectionCycleMonths
                    ? `${facility.inspectionCycleMonths} tháng / lần`
                    : "Chưa thiết lập"
                }
              />
              <InfoRow
                label="Lần kiểm tra gần nhất"
                value={formatDate(facility.lastInspectedAt)}
              />
              <InfoRow
                label="Hạn kiểm tra tiếp theo"
                value={formatDate(facility.nextInspectionDueDate)}
              />
              <InfoRow
                label="Trạng thái an toàn"
                value={renderSafetyBadge(facility.safetyStatus)}
              />
            </div>
          </section>

          {/* 4. Danh sách người liên hệ */}
          <section className="rounded-lg border border-[#E5E7EB] p-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#111827]">
              <User size={16} className="text-[#2563EB]" />
              Thông tin người liên hệ ({facility.contacts.length})
            </h3>
            {facility.contacts.length === 0 ? (
              <p className="text-sm text-[#6B7280]">
                Chưa có thông tin người liên hệ cho cơ sở này.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {facility.contacts.map((contact, idx) => (
                  <div
                    key={contact.id ?? `contact-${idx}`}
                    className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-3"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-[#111827]">
                        {contact.fullName}
                      </p>
                      {contact.isPrimary && (
                        <span className="rounded-full bg-[#DBEAFE] px-2 py-0.5 text-[11px] font-medium text-[#1D4ED8]">
                          Liên hệ chính
                        </span>
                      )}
                    </div>
                    {contact.positionTitle && (
                      <p className="mt-0.5 text-xs text-[#6B7280]">
                        {contact.positionTitle}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#374151]">
                      <span className="inline-flex items-center gap-1.5">
                        <Phone size={13} className="text-[#6B7280]" />
                        {contact.phone || "Chưa có SĐT"}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Mail size={13} className="text-[#6B7280]" />
                        {contact.email || "Chưa có email"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-[#E5E7EB] bg-[#F9FAFB] px-6 py-3">
          <Button type="button" variant="outline" onClick={onClose}>
            Đóng
          </Button>
          {canManage && onEdit && (
            <Button
              type="button"
              variant="primary"
              onClick={() => onEdit(facility)}
              className="gap-2"
            >
              <Pencil size={15} />
              Chỉnh sửa
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

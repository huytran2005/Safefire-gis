/**
 * Các kiểu dữ liệu chuẩn cho module Quản lý Cơ sở PCCC (Menu 2 - UC-005, UC-006, UC-007).
 * Bám sát cấu trúc bảng `facilities` và `facility_contacts` trong V2__create_database_schema.sql.
 */

/**
 * Trạng thái an toàn PCCC chuẩn hóa theo FT-16 (Xanh / Vàng / Đỏ) và quy ước ENUM tiếng Anh của V2.
 * Lưu ý: Nếu Giai đoạn 2 Backend trả mã khác từ DB (VD: AN_TOAN / CANH_BAO trong V5 seed),
 * tầng service sẽ map về 3 giá trị chuẩn này để không ảnh hưởng UI.
 */
export type SafetyStatus = "SAFE" | "PENDING_INSPECTION" | "VIOLATION";

export type AppendixCategory =
  | "PHU_LUC_I"
  | "PHU_LUC_II"
  | "PHU_LUC_III"
  | "PHU_LUC_IV";

export type FacilityViewRole = "LEADER" | "INSPECTOR";

export interface CatalogOption {
  id: number;
  code: string;
  name: string;
}

export interface AppendixOption {
  value: AppendixCategory;
  label: string;
  description: string;
}

export interface SafetyStatusOption {
  value: SafetyStatus;
  label: string;
}

export interface FacilityContact {
  id?: number;
  fullName: string;
  positionTitle?: string;
  phone?: string;
  email?: string;
  /** Đánh dấu đầu mối liên hệ chính (cột `is_primary BOOLEAN NOT NULL DEFAULT TRUE` trong DB) */
  isPrimary: boolean;
}

export interface Facility {
  id: number;
  facilityCode: string;
  name: string;
  taxCode?: string;
  economicType?: string;
  facilityTypeId: number;
  facilityTypeName: string;
  parentFacilityId?: number | null;
  parentFacilityName?: string | null;
  administrativeUnitId: number;
  administrativeUnitName: string;
  organizationId?: number | null;
  organizationName?: string | null;
  address: string;
  areaOrVolume?: number | null;
  appendixCategory?: AppendixCategory | null;
  inspectionCycleMonths?: number | null;
  lastInspectedAt?: string | null;
  nextInspectionDueDate?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  safetyStatus: SafetyStatus;
  needsLegalUpdate: boolean;
  contacts: FacilityContact[];
  createdAt?: string;
  updatedAt?: string;
}

export interface FacilityFormValues {
  facilityCode: string;
  name: string;
  taxCode?: string;
  economicType?: string;
  facilityTypeId: number | "";
  parentFacilityId?: number | null;
  administrativeUnitId: number | "";
  organizationId?: number | null;
  address: string;
  areaOrVolume?: number | null;
  appendixCategory?: AppendixCategory | "";
  inspectionCycleMonths?: number | null;
  lastInspectedAt?: string;
  nextInspectionDueDate?: string;
  latitude?: number | null;
  longitude?: number | null;
  safetyStatus: SafetyStatus;
  needsLegalUpdate: boolean;
  contacts: FacilityContact[];
}

export interface FacilityFilter {
  keyword: string;
  facilityTypeId: string;
  administrativeUnitId: string;
  appendixCategory: string;
  safetyStatus: string;
  needsLegalUpdateOnly: boolean;
}

export interface ImportPreviewRow {
  rowNumber: number;
  data: Partial<FacilityFormValues>;
  isValid: boolean;
  errors: string[];
}

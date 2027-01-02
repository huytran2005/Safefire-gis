import type { FacilityFormValues, ImportPreviewRow } from "@/types/facility";

export type FacilityValidationErrors = Record<string, string>;
export type ExistingFacilityCode = string | { facilityCode: string; id?: number };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_ALLOWED_PATTERN = /^\+?[0-9][0-9\s().-]{6,18}$/;

function toFiniteNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const normalized = String(value).trim().replace(/,/g, ".");
  if (!normalized) return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

function normalizeCode(code: string): string {
  return code.trim().toLocaleUpperCase("vi-VN");
}

function getExistingCode(item: ExistingFacilityCode): string {
  return typeof item === "string" ? item : item.facilityCode;
}

/** Kiểm tra cặp tọa độ GPS. Hai giá trị cùng bỏ trống được xem là hợp lệ. */
export function isValidCoordinate(
  latitude: number | string | null | undefined,
  longitude: number | string | null | undefined
): boolean {
  const latIsEmpty = latitude === null || latitude === undefined || latitude === "";
  const lngIsEmpty = longitude === null || longitude === undefined || longitude === "";

  if (latIsEmpty && lngIsEmpty) return true;
  if (latIsEmpty || lngIsEmpty) return false;

  const lat = toFiniteNumber(latitude);
  const lng = toFiniteNumber(longitude);
  return lat !== null && lng !== null && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

export function validateFacilityForm(
  values: FacilityFormValues,
  existingCodes: readonly ExistingFacilityCode[] = [],
  _editingId?: number
): FacilityValidationErrors {
  const errors: FacilityValidationErrors = {};
  const facilityCode = values.facilityCode?.trim() ?? "";
  const name = values.name?.trim() ?? "";

  if (!facilityCode) errors.facilityCode = "Vui lòng nhập mã cơ sở.";
  else if (
    existingCodes.some(
      (item) => normalizeCode(getExistingCode(item)) === normalizeCode(facilityCode)
    )
  ) {
    errors.facilityCode = "Mã cơ sở đã tồn tại. Vui lòng nhập mã khác.";
  }

  if (!name) errors.name = "Vui lòng nhập tên cơ sở.";
  if (values.facilityTypeId === "" || !Number.isFinite(Number(values.facilityTypeId)) || Number(values.facilityTypeId) <= 0) {
    errors.facilityTypeId = "Vui lòng chọn loại hình cơ sở.";
  }
  if (
    values.administrativeUnitId === "" ||
    !Number.isFinite(Number(values.administrativeUnitId)) ||
    Number(values.administrativeUnitId) <= 0
  ) {
    errors.administrativeUnitId = "Vui lòng chọn địa bàn hành chính.";
  }
  if (!values.address?.trim()) errors.address = "Vui lòng nhập địa chỉ cơ sở.";

  const latitude = toFiniteNumber(values.latitude);
  const longitude = toFiniteNumber(values.longitude);
  const latitudeProvided = values.latitude !== null && values.latitude !== undefined;
  const longitudeProvided = values.longitude !== null && values.longitude !== undefined;

  if (latitudeProvided && (latitude === null || latitude < -90 || latitude > 90)) {
    errors.latitude = "Vĩ độ phải nằm trong khoảng từ -90 đến 90.";
  }
  if (longitudeProvided && (longitude === null || longitude < -180 || longitude > 180)) {
    errors.longitude = "Kinh độ phải nằm trong khoảng từ -180 đến 180.";
  }
  if (latitudeProvided !== longitudeProvided) {
    if (!latitudeProvided) errors.latitude = "Vui lòng nhập đủ cả vĩ độ và kinh độ.";
    if (!longitudeProvided) errors.longitude = "Vui lòng nhập đủ cả vĩ độ và kinh độ.";
  }

  if (values.areaOrVolume !== null && values.areaOrVolume !== undefined) {
    const area = toFiniteNumber(values.areaOrVolume);
    if (area === null || area < 0) {
      errors.areaOrVolume = "Diện tích / khối tích phải lớn hơn hoặc bằng 0.";
    }
  }

  if (values.inspectionCycleMonths !== null && values.inspectionCycleMonths !== undefined) {
    const cycle = toFiniteNumber(values.inspectionCycleMonths);
    if (cycle === null || cycle <= 0) {
      errors.inspectionCycleMonths = "Chu kỳ kiểm tra phải lớn hơn 0 tháng.";
    }
  }

  values.contacts.forEach((contact, index) => {
    const hasAnyValue = Boolean(
      contact.fullName?.trim() ||
      contact.positionTitle?.trim() ||
      contact.phone?.trim() ||
      contact.email?.trim()
    );
    if (!hasAnyValue) return;

    if (!contact.fullName?.trim()) {
      errors[`contacts.${index}.fullName`] = "Vui lòng nhập họ tên người liên hệ.";
    }
    if (contact.phone?.trim() && !PHONE_ALLOWED_PATTERN.test(contact.phone.trim())) {
      errors[`contacts.${index}.phone`] = "Số điện thoại không đúng định dạng.";
    }
    if (contact.email?.trim() && !EMAIL_PATTERN.test(contact.email.trim())) {
      errors[`contacts.${index}.email`] = "Email không đúng định dạng.";
    }
  });

  return errors;
}

function normalizeRawFormData(rawRow: Record<string, unknown>): Partial<FacilityFormValues> {
  const raw = rawRow as Record<string, unknown>;
  const numberFields = [
    "facilityTypeId",
    "administrativeUnitId",
    "parentFacilityId",
    "organizationId",
    "areaOrVolume",
    "inspectionCycleMonths",
    "latitude",
    "longitude",
  ] as const;

  const normalized: Record<string, unknown> = { ...raw };
  for (const field of numberFields) {
    const rawValue = raw[field];
    if (rawValue === null || rawValue === undefined || rawValue === "") {
      normalized[field] = null;
      continue;
    }
    const parsed = Number(typeof rawValue === "string" ? rawValue.trim().replace(/,/g, ".") : rawValue);
    normalized[field] = Number.isFinite(parsed) ? parsed : Number.NaN;
  }

  normalized.facilityCode = String(raw.facilityCode ?? "").trim();
  normalized.name = String(raw.name ?? "").trim();
  normalized.address = String(raw.address ?? "").trim();
  normalized.taxCode = String(raw.taxCode ?? "").trim() || undefined;
  normalized.economicType = String(raw.economicType ?? "").trim() || undefined;
  normalized.safetyStatus = raw.safetyStatus || "PENDING_INSPECTION";
  normalized.needsLegalUpdate =
    raw.needsLegalUpdate === true ||
    ["true", "1", "yes", "có", "co", "x"].includes(
      String(raw.needsLegalUpdate ?? "").trim().toLocaleLowerCase("vi-VN")
    );
  normalized.contacts = Array.isArray(raw.contacts) ? raw.contacts : [];

  if (normalized.facilityTypeId === null) normalized.facilityTypeId = "";
  if (normalized.administrativeUnitId === null) normalized.administrativeUnitId = "";

  return normalized as Partial<FacilityFormValues>;
}

export function validateImportRow(
  rawRow: Record<string, unknown> | Partial<FacilityFormValues>,
  rowNumber: number,
  existingCodes: readonly ExistingFacilityCode[] = [],
  seenCodesInFile: Set<string> = new Set<string>()
): ImportPreviewRow {
  const data = normalizeRawFormData(rawRow as Record<string, unknown>);
  const errors: string[] = [];
  const code = String(data.facilityCode ?? "").trim();

  const currentCode = code ? normalizeCode(code) : "";
  const duplicateInFile = currentCode !== "" && seenCodesInFile.has(currentCode);
  if (currentCode) seenCodesInFile.add(currentCode);

  const fieldErrors = validateFacilityForm(data as FacilityFormValues, existingCodes);

  for (const message of Object.values(fieldErrors)) {
    errors.push(message);
  }
  if (duplicateInFile) {
    errors.push("Trùng mã cơ sở trong cùng file Excel.");
  }

  return {
    rowNumber,
    data,
    isValid: errors.length === 0,
    errors: [...new Set(errors)],
  };
}

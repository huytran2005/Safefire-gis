"use client";

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import {
  Building2,
  ContactRound,
  MapPin,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/common/Button";
import { Checkbox } from "@/components/common/Checkbox";
import { Input } from "@/components/common/Input";
import {
  MOCK_ADMINISTRATIVE_UNITS,
  MOCK_APPENDIX_OPTIONS,
  MOCK_FACILITY_TYPES,
  MOCK_ORGANIZATIONS,
  MOCK_SAFETY_STATUS_OPTIONS,
} from "@/mocks/facilities.mock";
import type {
  Facility,
  FacilityContact,
  FacilityFormValues,
  SafetyStatus,
} from "@/types/facility";
import { validateFacilityForm } from "@/utils/facilityValidation";

export type FacilityFormMode = "create" | "edit";

export interface FacilityFormModalProps {
  isOpen: boolean;
  mode: FacilityFormMode;
  initialData?: Facility | null;
  existingFacilities: Facility[];
  onClose: () => void;
  onSubmit: (values: FacilityFormValues) => void;
}

const SELECT_CLASS =
  "h-10 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm text-[#111827] outline-none transition focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] disabled:bg-[#F9FAFB]";

function emptyContact(): FacilityContact {
  return { fullName: "", positionTitle: "", phone: "", email: "", isPrimary: true };
}

export function initFormState(initialData?: Facility | null): FacilityFormValues {
  if (!initialData) {
    return {
      facilityCode: "",
      name: "",
      taxCode: "",
      economicType: "",
      facilityTypeId: "",
      parentFacilityId: null,
      administrativeUnitId: "",
      organizationId: null,
      address: "",
      areaOrVolume: null,
      appendixCategory: "",
      inspectionCycleMonths: null,
      lastInspectedAt: "",
      nextInspectionDueDate: "",
      latitude: null,
      longitude: null,
      safetyStatus: "PENDING_INSPECTION",
      needsLegalUpdate: false,
      contacts: [emptyContact()],
    };
  }

  return {
    facilityCode: initialData.facilityCode,
    name: initialData.name,
    taxCode: initialData.taxCode ?? "",
    economicType: initialData.economicType ?? "",
    facilityTypeId: initialData.facilityTypeId,
    parentFacilityId: initialData.parentFacilityId ?? null,
    administrativeUnitId: initialData.administrativeUnitId,
    organizationId: initialData.organizationId ?? null,
    address: initialData.address,
    areaOrVolume: initialData.areaOrVolume ?? null,
    appendixCategory: initialData.appendixCategory ?? "",
    inspectionCycleMonths: initialData.inspectionCycleMonths ?? null,
    lastInspectedAt: initialData.lastInspectedAt ?? "",
    nextInspectionDueDate: initialData.nextInspectionDueDate ?? "",
    latitude: initialData.latitude ?? null,
    longitude: initialData.longitude ?? null,
    safetyStatus: initialData.safetyStatus,
    needsLegalUpdate: initialData.needsLegalUpdate,
    contacts: initialData.contacts.length
      ? initialData.contacts.map((contact) => ({ ...contact }))
      : [emptyContact()],
  };
}

function Field({
  label,
  required,
  error,
  children,
  hint,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5 text-sm">
      <span className="font-medium text-[#374151]">
        {label}{required && <span className="ml-1 text-[#DC2626]">*</span>}
      </span>
      {children}
      {error && <span className="text-xs leading-4 text-[#DC2626]">{error}</span>}
      {!error && hint && <span className="text-xs text-[#9CA3AF]">{hint}</span>}
    </label>
  );
}

function Section({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-[#E5E7EB] p-4 sm:p-5">
      <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-[#111827]">
        <span className="text-[#2563EB]">{icon}</span>
        {title}
      </h3>
      {children}
    </section>
  );
}

export default function FacilityFormModal({
  isOpen,
  mode,
  initialData,
  existingFacilities,
  onClose,
  onSubmit,
}: FacilityFormModalProps) {
  const [values, setValues] = useState<FacilityFormValues>(() => initFormState(initialData));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setValues(initFormState(initialData));
    setErrors({});
    setSubmitError("");
  }, [isOpen, initialData, mode]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const parentFacilities = useMemo(
    () => existingFacilities.filter((facility) => facility.id !== initialData?.id),
    [existingFacilities, initialData?.id]
  );

  if (!isOpen) return null;

  const updateField = <K extends keyof FacilityFormValues>(
    field: K,
    value: FacilityFormValues[K]
  ) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field as string]) return current;
      const next = { ...current };
      delete next[field as string];
      return next;
    });
  };

  const updateContact = <K extends keyof FacilityContact>(
    index: number,
    field: K,
    value: FacilityContact[K]
  ) => {
    setValues((current) => ({
      ...current,
      contacts: current.contacts.map((contact, currentIndex) => {
        if (currentIndex !== index) return contact;
        return { ...contact, [field]: value };
      }),
    }));
    setErrors((current) => {
      const next = { ...current };
      delete next[`contacts.${index}.${String(field)}`];
      return next;
    });
  };

  const addContact = () => {
    setValues((current) => ({ ...current, contacts: [...current.contacts, emptyContact()] }));
  };

  const removeContact = (index: number) => {
    setValues((current) => ({
      ...current,
      contacts: current.contacts.filter((_, currentIndex) => currentIndex !== index),
    }));
    setErrors((current) => {
      const next: Record<string, string> = {};
      Object.entries(current).forEach(([key, value]) => {
        if (!key.startsWith("contacts.")) next[key] = value;
      });
      return next;
    });
  };

  const setPrimaryContact = (index: number, checked: boolean) => {
    setValues((current) => ({
      ...current,
      contacts: current.contacts.map((contact, currentIndex) => ({
        ...contact,
        isPrimary: checked ? currentIndex === index : currentIndex === index ? false : contact.isPrimary,
      })),
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError("");

    const existingCodes = existingFacilities
      .filter((facility) => facility.id !== initialData?.id)
      .map((facility) => facility.facilityCode);
    const nextErrors = validateFacilityForm(values, existingCodes, initialData?.id);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      const firstInvalid = Object.keys(nextErrors)[0];
      document.getElementById(`facility-field-${firstInvalid.replaceAll(".", "-")}`)?.focus();
      return;
    }

    const cleanedValues: FacilityFormValues = {
      ...values,
      facilityCode: values.facilityCode.trim(),
      name: values.name.trim(),
      taxCode: values.taxCode?.trim() || undefined,
      economicType: values.economicType?.trim() || undefined,
      address: values.address.trim(),
      contacts: values.contacts
        .filter((contact) => Boolean(
          contact.fullName.trim() ||
          contact.positionTitle?.trim() ||
          contact.phone?.trim() ||
          contact.email?.trim()
        ))
        .map((contact) => ({
          ...contact,
          fullName: contact.fullName.trim(),
          positionTitle: contact.positionTitle?.trim() || undefined,
          phone: contact.phone?.trim() || undefined,
          email: contact.email?.trim() || undefined,
        })),
    };

    try {
      onSubmit(cleanedValues);
      onClose();
    } catch {
      setSubmitError("Không thể lưu thông tin cơ sở. Vui lòng thử lại.");
    }
  };

  const inputId = (field: string) => `facility-field-${field.replaceAll(".", "-")}`;
  const inputError = (field: string) => errors[field];
  const numberValue = (value: number | null | undefined) => value ?? "";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="facility-form-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-[#111827]/50 p-3 backdrop-blur-[1px] sm:p-5"
    >
      <div className="my-auto flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E7EB] px-5 py-4 sm:px-7">
          <div>
            <h2 id="facility-form-title" className="text-lg font-semibold text-[#111827]">
              {mode === "create" ? "Thêm cơ sở PCCC" : "Chỉnh sửa cơ sở PCCC"}
            </h2>
            <p className="mt-1 text-xs leading-5 text-[#6B7280]">
              {mode === "create"
                ? "Nhập thông tin để tạo hồ sơ cơ sở mới trong hệ thống."
                : `Cập nhật thông tin cho ${initialData?.name ?? "cơ sở"}.`}
              <span className="ml-1 text-[#DC2626]">(*) Trường bắt buộc</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng biểu mẫu"
            className="rounded-lg p-1.5 text-[#6B7280] transition hover:bg-[#F3F4F6] hover:text-[#111827]"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-7">
            {submitError && (
              <div role="alert" className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-sm text-[#B91C1C]">
                {submitError}
              </div>
            )}

            <Section icon={<Building2 size={17} />} title="Thông tin hành chính">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Mã cơ sở" required error={inputError("facilityCode")}>
                  <Input
                    id={inputId("facilityCode")}
                    value={values.facilityCode}
                    onChange={(event) => updateField("facilityCode", event.target.value)}
                    placeholder="VD: CS-Q1-001"
                    variant={inputError("facilityCode") ? "error" : "default"}
                    aria-invalid={Boolean(inputError("facilityCode"))}
                  />
                </Field>
                <Field label="Tên cơ sở" required error={inputError("name")}>
                  <Input
                    id={inputId("name")}
                    value={values.name}
                    onChange={(event) => updateField("name", event.target.value)}
                    placeholder="Nhập tên cơ sở"
                    variant={inputError("name") ? "error" : "default"}
                    aria-invalid={Boolean(inputError("name"))}
                  />
                </Field>
                <Field label="Mã số thuế">
                  <Input
                    value={values.taxCode ?? ""}
                    onChange={(event) => updateField("taxCode", event.target.value)}
                    placeholder="Nhập mã số thuế"
                  />
                </Field>
                <Field label="Loại hình kinh tế">
                  <Input
                    value={values.economicType ?? ""}
                    onChange={(event) => updateField("economicType", event.target.value)}
                    placeholder="VD: Công ty cổ phần"
                  />
                </Field>
                <Field label="Loại hình cơ sở" required error={inputError("facilityTypeId")}>
                  <select
                    id={inputId("facilityTypeId")}
                    value={values.facilityTypeId}
                    onChange={(event) => updateField("facilityTypeId", event.target.value ? Number(event.target.value) : "")}
                    className={SELECT_CLASS}
                    aria-invalid={Boolean(inputError("facilityTypeId"))}
                  >
                    <option value="">Chọn loại hình cơ sở</option>
                    {MOCK_FACILITY_TYPES.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}
                  </select>
                </Field>
                <Field label="Cơ sở / tòa nhà cha" hint="Dùng cho mô hình tòa nhà có nhiều hộ/cơ sở.">
                  <select
                    value={values.parentFacilityId ?? ""}
                    onChange={(event) => updateField("parentFacilityId", event.target.value ? Number(event.target.value) : null)}
                    className={SELECT_CLASS}
                  >
                    <option value="">Không có cơ sở cha</option>
                    {parentFacilities.map((facility) => (
                      <option key={facility.id} value={facility.id}>{facility.facilityCode} · {facility.name}</option>
                    ))}
                  </select>
                </Field>
              </div>
            </Section>

            <Section icon={<MapPin size={17} />} title="Địa bàn và vị trí">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Địa bàn hành chính" required error={inputError("administrativeUnitId")}>
                  <select
                    id={inputId("administrativeUnitId")}
                    value={values.administrativeUnitId}
                    onChange={(event) => updateField("administrativeUnitId", event.target.value ? Number(event.target.value) : "")}
                    className={SELECT_CLASS}
                    aria-invalid={Boolean(inputError("administrativeUnitId"))}
                  >
                    <option value="">Chọn địa bàn</option>
                    {MOCK_ADMINISTRATIVE_UNITS.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}
                  </select>
                </Field>
                <Field label="Đơn vị quản lý PCCC">
                  <select
                    value={values.organizationId ?? ""}
                    onChange={(event) => updateField("organizationId", event.target.value ? Number(event.target.value) : null)}
                    className={SELECT_CLASS}
                  >
                    <option value="">Chọn đơn vị quản lý</option>
                    {MOCK_ORGANIZATIONS.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}
                  </select>
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Địa chỉ chi tiết" required error={inputError("address")}>
                    <Input
                      id={inputId("address")}
                      value={values.address}
                      onChange={(event) => updateField("address", event.target.value)}
                      placeholder="Số nhà, đường, phường/xã, quận/huyện..."
                      variant={inputError("address") ? "error" : "default"}
                      aria-invalid={Boolean(inputError("address"))}
                    />
                  </Field>
                </div>
                <Field label="Vĩ độ (Latitude)" error={inputError("latitude")} hint="Từ -90 đến 90.">
                  <Input
                    id={inputId("latitude")}
                    type="number"
                    step="any"
                    value={numberValue(values.latitude)}
                    onChange={(event) => updateField("latitude", event.target.value === "" ? null : Number(event.target.value))}
                    placeholder="VD: 10.775658"
                    variant={inputError("latitude") ? "error" : "default"}
                    aria-invalid={Boolean(inputError("latitude"))}
                  />
                </Field>
                <Field label="Kinh độ (Longitude)" error={inputError("longitude")} hint="Từ -180 đến 180.">
                  <Input
                    id={inputId("longitude")}
                    type="number"
                    step="any"
                    value={numberValue(values.longitude)}
                    onChange={(event) => updateField("longitude", event.target.value === "" ? null : Number(event.target.value))}
                    placeholder="VD: 106.701988"
                    variant={inputError("longitude") ? "error" : "default"}
                    aria-invalid={Boolean(inputError("longitude"))}
                  />
                </Field>
              </div>
            </Section>

            <Section icon={<ShieldCheck size={17} />} title="Thông tin nghiệp vụ PCCC">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Phụ lục Nghị định 136">
                  <select
                    value={values.appendixCategory ?? ""}
                    onChange={(event) => updateField("appendixCategory", event.target.value as FacilityFormValues["appendixCategory"])}
                    className={SELECT_CLASS}
                  >
                    <option value="">Chọn phụ lục</option>
                    {MOCK_APPENDIX_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label} — {option.description}</option>)}
                  </select>
                </Field>
                <Field label="Diện tích / Khối tích" error={inputError("areaOrVolume")}>
                  <Input
                    id={inputId("areaOrVolume")}
                    type="number"
                    min="0"
                    step="any"
                    value={numberValue(values.areaOrVolume)}
                    onChange={(event) => updateField("areaOrVolume", event.target.value === "" ? null : Number(event.target.value))}
                    placeholder="Nhập diện tích hoặc khối tích"
                    variant={inputError("areaOrVolume") ? "error" : "default"}
                  />
                </Field>
                <Field label="Chu kỳ kiểm tra (tháng)" error={inputError("inspectionCycleMonths")}>
                  <Input
                    id={inputId("inspectionCycleMonths")}
                    type="number"
                    min="1"
                    step="1"
                    value={numberValue(values.inspectionCycleMonths)}
                    onChange={(event) => updateField("inspectionCycleMonths", event.target.value === "" ? null : Number(event.target.value))}
                    placeholder="VD: 6 hoặc 12"
                    variant={inputError("inspectionCycleMonths") ? "error" : "default"}
                  />
                </Field>
                <Field label="Trạng thái an toàn">
                  <select
                    value={values.safetyStatus}
                    onChange={(event) => updateField("safetyStatus", event.target.value as SafetyStatus)}
                    className={SELECT_CLASS}
                  >
                    {MOCK_SAFETY_STATUS_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                </Field>
                <Field label="Ngày kiểm tra gần nhất">
                  <Input
                    type="date"
                    value={values.lastInspectedAt ?? ""}
                    onChange={(event) => updateField("lastInspectedAt", event.target.value)}
                  />
                </Field>
                <Field label="Hạn kiểm tra tiếp theo">
                  <Input
                    type="date"
                    value={values.nextInspectionDueDate ?? ""}
                    onChange={(event) => updateField("nextInspectionDueDate", event.target.value)}
                  />
                </Field>
                <div className="sm:col-span-2 rounded-lg bg-[#F9FAFB] px-3 py-3">
                  <Checkbox
                    checked={values.needsLegalUpdate}
                    onCheckedChange={(checked) => updateField("needsLegalUpdate", checked)}
                    label="Cơ sở cần cập nhật hồ sơ pháp lý"
                  />
                </div>
              </div>
            </Section>

            <Section icon={<ContactRound size={17} />} title="Thông tin người liên hệ">
              <div className="flex flex-col gap-3">
                {values.contacts.map((contact, index) => (
                  <div key={`contact-${index}`} className="rounded-lg border border-[#E5E7EB] p-3 sm:p-4">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#374151]">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EFF6FF] text-xs text-[#1D4ED8]">{index + 1}</span>
                        Người liên hệ {index + 1}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeContact(index)}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2]"
                        aria-label={`Xóa người liên hệ ${index + 1}`}
                      >
                        <Trash2 size={14} /> Xóa
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Field label="Họ và tên" error={inputError(`contacts.${index}.fullName`)}>
                        <Input
                          id={inputId(`contacts.${index}.fullName`)}
                          value={contact.fullName}
                          onChange={(event) => updateContact(index, "fullName", event.target.value)}
                          placeholder="Nhập họ tên"
                          variant={inputError(`contacts.${index}.fullName`) ? "error" : "default"}
                        />
                      </Field>
                      <Field label="Chức vụ">
                        <Input
                          value={contact.positionTitle ?? ""}
                          onChange={(event) => updateContact(index, "positionTitle", event.target.value)}
                          placeholder="VD: Chủ cơ sở"
                        />
                      </Field>
                      <Field label="Số điện thoại" error={inputError(`contacts.${index}.phone`)}>
                        <Input
                          id={inputId(`contacts.${index}.phone`)}
                          value={contact.phone ?? ""}
                          onChange={(event) => updateContact(index, "phone", event.target.value)}
                          placeholder="Nhập số điện thoại"
                          variant={inputError(`contacts.${index}.phone`) ? "error" : "default"}
                        />
                      </Field>
                      <Field label="Email" error={inputError(`contacts.${index}.email`)}>
                        <Input
                          id={inputId(`contacts.${index}.email`)}
                          type="email"
                          value={contact.email ?? ""}
                          onChange={(event) => updateContact(index, "email", event.target.value)}
                          placeholder="name@example.com"
                          variant={inputError(`contacts.${index}.email`) ? "error" : "default"}
                        />
                      </Field>
                      <div className="sm:col-span-2">
                        <Checkbox
                          checked={contact.isPrimary}
                          onCheckedChange={(checked) => setPrimaryContact(index, checked)}
                          label="Người liên hệ chính"
                        />
                      </div>
                    </div>
                  </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={addContact} className="w-fit gap-2">
                  <Plus size={15} /> Thêm người liên hệ
                </Button>
              </div>
            </Section>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#E5E7EB] bg-[#F9FAFB] px-5 py-3 sm:px-7">
            <Button type="button" variant="outline" onClick={onClose}>Hủy</Button>
            <Button type="submit" variant="primary" className="min-w-32">
              {mode === "create" ? "Thêm cơ sở" : "Lưu thay đổi"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

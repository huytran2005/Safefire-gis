"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileUp,
  LoaderCircle,
  RefreshCw,
  UploadCloud,
  X,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/common/Button";
import {
  MOCK_ADMINISTRATIVE_UNITS,
  MOCK_APPENDIX_OPTIONS,
  MOCK_FACILITY_TYPES,
  MOCK_ORGANIZATIONS,
} from "@/mocks/facilities.mock";
import type { Facility, FacilityFormValues, ImportPreviewRow } from "@/types/facility";
import { validateImportRow } from "@/utils/facilityValidation";

export interface FacilityImportModalProps {
  isOpen: boolean;
  existingFacilities: Facility[];
  onClose: () => void;
  onImport: (rows: FacilityFormValues[]) => void;
}

type ImportStep = 1 | 2 | 3;
type WorkbookCell = string | number | boolean | Date | null | undefined;

const ACCEPTED_EXTENSIONS = [".xlsx", ".xls", ".csv"];
const SAMPLE_HEADERS = [
  "Mã cơ sở",
  "Tên cơ sở",
  "Mã số thuế",
  "Loại hình kinh tế",
  "Loại hình cơ sở",
  "Cơ sở cha (mã cơ sở)",
  "Địa bàn hành chính",
  "Đơn vị quản lý PCCC",
  "Địa chỉ chi tiết",
  "Diện tích / Khối tích",
  "Phụ lục NĐ 136",
  "Chu kỳ kiểm tra (tháng)",
  "Ngày kiểm tra gần nhất",
  "Hạn kiểm tra tiếp theo",
  "Vĩ độ",
  "Kinh độ",
  "Trạng thái an toàn",
  "Cần cập nhật pháp lý",
  "Họ tên người liên hệ",
  "Chức vụ người liên hệ",
  "Số điện thoại người liên hệ",
  "Email người liên hệ",
];

function normalizeHeader(value: unknown): string {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLocaleLowerCase("vi-VN")
    .replace(/[^a-z0-9]/g, "");
}

function normalizeLabel(value: unknown): string {
  return normalizeHeader(value);
}

function parseBoolean(value: unknown): boolean {
  return ["1", "true", "yes", "co", "x", "can", "cancapnhat"].includes(normalizeHeader(value));
}

function parseOptionalNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const normalized = typeof value === "string" ? value.trim().replace(/,/g, ".") : value;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function formatDateCell(value: unknown, xlsx: typeof import("xlsx")): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
  }
  if (typeof value === "number" && Number.isFinite(value)) {
    const date = xlsx.SSF.parse_date_code(value);
    if (date) {
      return `${date.y}-${String(date.m).padStart(2, "0")}-${String(date.d).padStart(2, "0")}`;
    }
  }
  const text = String(value ?? "").trim();
  if (!text) return "";
  const vietnameseDate = text.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (vietnameseDate) {
    return `${vietnameseDate[3]}-${vietnameseDate[2].padStart(2, "0")}-${vietnameseDate[1].padStart(2, "0")}`;
  }
  return text;
}

function findCatalogId(value: unknown, catalog: { id: number; code: string; name: string }[]): number | "" {
  if (value === null || value === undefined || value === "") return "";
  const numeric = Number(value);
  if (Number.isInteger(numeric) && catalog.some((item) => item.id === numeric)) return numeric;
  const normalized = normalizeLabel(value);
  return catalog.find(
    (item) => normalizeLabel(item.name) === normalized || normalizeLabel(item.code) === normalized
  )?.id ?? "";
}

function findAppendix(value: unknown): FacilityFormValues["appendixCategory"] {
  if (!value) return "";
  const normalized = normalizeLabel(value);
  const match = MOCK_APPENDIX_OPTIONS.find(
    (item) => normalizeLabel(item.label) === normalized || normalizeLabel(item.value) === normalized
  );
  return match?.value ?? "";
}

function findSafetyStatus(value: unknown): FacilityFormValues["safetyStatus"] {
  if (!value) return "PENDING_INSPECTION";
  const normalized = normalizeLabel(value);
  if (normalized.includes("vipham") || normalized === "violation") return "VIOLATION";
  if (normalized.includes("chokiemtra") || normalized.includes("pendinginspection")) {
    return "PENDING_INSPECTION";
  }
  if (normalized === "antoan" || normalized === "safe") return "SAFE";
  return "PENDING_INSPECTION";
}

function mapRowToFormValues(
  headers: string[],
  cells: WorkbookCell[],
  xlsx: typeof import("xlsx"),
  existingFacilities: Facility[]
): Record<string, unknown> {
  const values = new Map<string, unknown>();
  headers.forEach((header, index) => values.set(header, cells[index] ?? ""));
  const get = (...aliases: string[]) => {
    for (const alias of aliases) {
      const key = normalizeHeader(alias);
      if (values.has(key)) return values.get(key);
    }
    return "";
  };

  const parentValue = get("Cơ sở cha (mã cơ sở)", "Mã cơ sở cha", "Cơ sở cha");
  const parentFacility = existingFacilities.find(
    (facility) =>
      normalizeLabel(facility.facilityCode) === normalizeLabel(parentValue) ||
      normalizeLabel(facility.name) === normalizeLabel(parentValue)
  );
  const typeValue = get("Loại hình cơ sở", "Loại hình", "facilityTypeId");
  const adminValue = get("Địa bàn hành chính", "Địa bàn", "administrativeUnitId");
  const organizationValue = get("Đơn vị quản lý PCCC", "Đơn vị quản lý", "organizationId");
  const contactName = String(get("Họ tên người liên hệ", "Tên người liên hệ", "contactName") ?? "").trim();
  const contactPosition = String(get("Chức vụ người liên hệ", "Chức vụ", "contactPosition") ?? "").trim();
  const contactPhone = String(get("Số điện thoại người liên hệ", "Điện thoại", "Số điện thoại", "contactPhone") ?? "").trim();
  const contactEmail = String(get("Email người liên hệ", "Email", "contactEmail") ?? "").trim();

  return {
    facilityCode: get("Mã cơ sở", "Mã", "facilityCode"),
    name: get("Tên cơ sở", "name"),
    taxCode: get("Mã số thuế", "MST", "taxCode"),
    economicType: get("Loại hình kinh tế", "economicType"),
    facilityTypeId: findCatalogId(typeValue, MOCK_FACILITY_TYPES),
    parentFacilityId: parentFacility?.id ?? null,
    administrativeUnitId: findCatalogId(adminValue, MOCK_ADMINISTRATIVE_UNITS),
    organizationId: findCatalogId(organizationValue, MOCK_ORGANIZATIONS),
    address: get("Địa chỉ chi tiết", "Địa chỉ", "address"),
    areaOrVolume: parseOptionalNumber(get("Diện tích / Khối tích", "Diện tích", "Khối tích", "areaOrVolume")),
    appendixCategory: findAppendix(get("Phụ lục NĐ 136", "Phụ lục", "appendixCategory")),
    inspectionCycleMonths: parseOptionalNumber(get("Chu kỳ kiểm tra (tháng)", "Chu kỳ kiểm tra", "inspectionCycleMonths")),
    lastInspectedAt: formatDateCell(get("Ngày kiểm tra gần nhất", "lastInspectedAt"), xlsx),
    nextInspectionDueDate: formatDateCell(get("Hạn kiểm tra tiếp theo", "Ngày kiểm tra tiếp theo", "nextInspectionDueDate"), xlsx),
    latitude: parseOptionalNumber(get("Vĩ độ", "Latitude", "latitude")),
    longitude: parseOptionalNumber(get("Kinh độ", "Longitude", "longitude")),
    safetyStatus: findSafetyStatus(get("Trạng thái an toàn", "safetyStatus")),
    needsLegalUpdate: parseBoolean(get("Cần cập nhật pháp lý", "Cần cập nhật hồ sơ pháp lý", "needsLegalUpdate")),
    contacts: contactName || contactPosition || contactPhone || contactEmail
      ? [{ fullName: contactName, positionTitle: contactPosition, phone: contactPhone, email: contactEmail, isPrimary: true }]
      : [],
  };
}

function buildPreview(
  rows: Array<{ data: Record<string, unknown>; rowNumber: number }>,
  existingFacilities: Facility[]
): ImportPreviewRow[] {
  const existingCodes = existingFacilities.map((facility) => facility.facilityCode);
  const seenCodesInFile = new Set<string>();
  return rows.map(({ data, rowNumber }) =>
    validateImportRow(data, rowNumber, existingCodes, seenCodesInFile)
  );
}

async function readSpreadsheet(file: File, existingFacilities: Facility[]): Promise<ImportPreviewRow[]> {
  const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
  if (!ACCEPTED_EXTENSIONS.includes(extension)) {
    throw new Error("Định dạng file không được hỗ trợ. Vui lòng chọn .xlsx, .xls hoặc .csv.");
  }
  if (file.size === 0) throw new Error("File tải lên đang trống.");
  if (file.size > 10 * 1024 * 1024) throw new Error("Dung lượng file vượt quá 10 MB.");

  const xlsx = await import("xlsx");
  const buffer = await file.arrayBuffer();
  const workbook = xlsx.read(buffer, { type: "array", cellDates: true });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) throw new Error("Không tìm thấy trang tính trong file.");

  const worksheet = workbook.Sheets[firstSheetName];
  const matrix = xlsx.utils.sheet_to_json<WorkbookCell[]>(worksheet, {
    header: 1,
    defval: "",
    raw: true,
    blankrows: false,
  });
  if (matrix.length < 2) throw new Error("File chưa có dòng dữ liệu. Hãy tải file mẫu và điền thông tin trước khi Import.");

  const headers = matrix[0].map((cell) => normalizeHeader(cell));
  if (headers.every((header) => !header)) throw new Error("Không tìm thấy dòng tiêu đề cột trong file.");
  const rows = matrix
    .slice(1)
    .map((cells, index) => ({ cells, rowNumber: index + 2 }))
    .filter(({ cells }) => cells.some((cell) => String(cell ?? "").trim() !== ""))
    .map(({ cells, rowNumber }) => ({
      data: mapRowToFormValues(headers, cells, xlsx, existingFacilities),
      rowNumber,
    }));

  if (rows.length === 0) throw new Error("File chưa có bản ghi dữ liệu.");
  return buildPreview(rows, existingFacilities);
}

function downloadTemplate() {
  void import("xlsx").then((xlsx) => {
    const example = [
      "CS-MAU-001",
      "Cơ sở mẫu để tham khảo",
      "0312345678",
      "Công ty TNHH",
      "Khách sạn / Cơ sở lưu trú",
      "",
      "Phường Bến Nghé, Quận 1",
      "Đội Cảnh sát PCCC & CNCH Công an Quận 1",
      "01 Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP.HCM",
      1200,
      "Phụ lục II",
      6,
      "2026-01-15",
      "2026-07-15",
      10.775658,
      106.701988,
      "An toàn",
      "Không",
      "Nguyễn Văn A",
      "Quản lý cơ sở",
      "0901234567",
      "a@example.com",
    ];
    const worksheet = xlsx.utils.aoa_to_sheet([
      SAMPLE_HEADERS,
      example,
    ]);
    worksheet["!cols"] = SAMPLE_HEADERS.map((header) => ({ wch: Math.max(18, Math.min(36, header.length + 5)) }));
    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, "Danh sach co so");
    xlsx.writeFile(workbook, "Mau_Import_Co_So_PCCC.xlsx");
  });
}

function StepIndicator({ step }: { step: ImportStep }) {
  const steps = ["Tải file", "Kiểm tra dữ liệu", "Hoàn tất"];
  return (
    <div className="flex items-center justify-center gap-2 px-5 py-4 sm:px-7">
      {steps.map((label, index) => {
        const stepNumber = (index + 1) as ImportStep;
        const completed = stepNumber < step;
        const active = stepNumber === step;
        return (
          <div key={label} className="flex min-w-0 flex-1 items-center gap-2 last:flex-none">
            <div className="flex min-w-0 items-center gap-2">
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${completed ? "bg-[#16A34A] text-white" : active ? "bg-[#2563EB] text-white" : "bg-[#F3F4F6] text-[#6B7280]"}`}>
                {completed ? <Check size={14} /> : stepNumber}
              </span>
              <span className={`hidden truncate text-xs font-medium sm:block ${active ? "text-[#1D4ED8]" : completed ? "text-[#15803D]" : "text-[#9CA3AF]"}`}>{label}</span>
            </div>
            {index < steps.length - 1 && <span className={`h-px min-w-3 flex-1 ${stepNumber < step ? "bg-[#16A34A]" : "bg-[#E5E7EB]"}`} />}
          </div>
        );
      })}
    </div>
  );
}

export default function FacilityImportModal({
  isOpen,
  ...props
}: FacilityImportModalProps) {
  if (!isOpen) return null;
  return <FacilityImportDialog {...props} />;
}

function FacilityImportDialog({
  existingFacilities,
  onClose,
  onImport,
}: Omit<FacilityImportModalProps, "isOpen">) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<ImportStep>(1);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewRows, setPreviewRows] = useState<ImportPreviewRow[]>([]);
  const [isReading, setIsReading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState("");
  const [importedCount, setImportedCount] = useState(0);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isReading) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isReading, onClose]);

  const validRows = useMemo(() => previewRows.filter((row) => row.isValid), [previewRows]);
  const invalidRows = useMemo(() => previewRows.filter((row) => !row.isValid), [previewRows]);

  const processFile = async (file: File) => {
    setFileError("");
    setSelectedFile(file);
    setIsReading(true);
    try {
      const rows = await readSpreadsheet(file, existingFacilities);
      setPreviewRows(rows);
      setStep(2);
    } catch (error) {
      setPreviewRows([]);
      setFileError(error instanceof Error ? error.message : "Không thể đọc file. Vui lòng kiểm tra lại định dạng.");
    } finally {
      setIsReading(false);
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) void processFile(file);
    event.target.value = "";
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) void processFile(file);
  };

  const handleImport = () => {
    const rowsToImport = validRows.map((row) => row.data as FacilityFormValues);
    onImport(rowsToImport);
    setImportedCount(rowsToImport.length);
    setStep(3);
  };

  const startOver = () => {
    setStep(1);
    setSelectedFile(null);
    setPreviewRows([]);
    setFileError("");
    setImportedCount(0);
  };

  const displayValue = (value: unknown) => {
    if (value === null || value === undefined || value === "") return "—";
    return String(value);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="facility-import-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isReading) onClose();
      }}
      className="fixed inset-0 z-[95] flex items-center justify-center overflow-y-auto bg-[#111827]/50 p-3 backdrop-blur-[1px] sm:p-5"
    >
      <div className="my-auto flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E7EB] px-5 py-4 sm:px-7">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
              <FileSpreadsheet size={20} />
            </div>
            <div>
              <h2 id="facility-import-title" className="text-lg font-semibold text-[#111827]">Import danh sách cơ sở PCCC</h2>
              <p className="mt-1 text-xs leading-5 text-[#6B7280]">Tải lên file Excel để kiểm tra và thêm các cơ sở hợp lệ vào danh bạ.</p>
            </div>
          </div>
          <button type="button" onClick={onClose} disabled={isReading} aria-label="Đóng Import" className="rounded-lg p-1.5 text-[#6B7280] hover:bg-[#F3F4F6] disabled:opacity-50">
            <X size={19} />
          </button>
        </div>

        <StepIndicator step={step} />

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 sm:px-7">
          {step === 1 && (
            <div className="mx-auto flex max-w-3xl flex-col gap-5">
              <div
                onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`rounded-2xl border-2 border-dashed px-5 py-9 text-center transition-colors sm:px-10 ${isDragging ? "border-[#2563EB] bg-[#EFF6FF]" : "border-[#CBD5E1] bg-[#F8FAFC]"}`}
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#2563EB] shadow-sm">
                  {isReading ? <LoaderCircle className="animate-spin" size={25} /> : <UploadCloud size={26} />}
                </div>
                <h3 className="mt-4 text-base font-semibold text-[#111827]">
                  {isReading ? "Đang đọc và kiểm tra file..." : "Kéo thả file Excel vào đây"}
                </h3>
                <p className="mt-1 text-sm text-[#6B7280]">Hoặc chọn file từ thiết bị của bạn</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv"
                  onChange={handleFileChange}
                  className="hidden"
                  aria-label="Chọn file Excel"
                />
                <Button type="button" onClick={() => fileInputRef.current?.click()} disabled={isReading} className="mt-5 gap-2">
                  <FileUp size={16} /> Chọn file tải lên
                </Button>
                <p className="mt-4 text-xs text-[#9CA3AF]">Hỗ trợ .xlsx, .xls, .csv · Tối đa 10 MB</p>
              </div>

              {selectedFile && (
                <div className="flex items-center gap-3 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2.5">
                  <FileSpreadsheet size={19} className="shrink-0 text-[#2563EB]" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[#1E40AF]">{selectedFile.name}</p>
                    <p className="text-xs text-[#3B82F6]">{(selectedFile.size / 1024).toFixed(1)} KB</p>
                  </div>
                  {isReading && <LoaderCircle size={17} className="animate-spin text-[#2563EB]" />}
                </div>
              )}

              {fileError && (
                <div role="alert" className="flex items-start gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2.5 text-sm text-[#B91C1C]">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  <p>{fileError}</p>
                </div>
              )}

              <div className="rounded-xl border border-[#E5E7EB] p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-2">
                    <Download size={17} className="mt-0.5 shrink-0 text-[#2563EB]" />
                    <div>
                      <p className="text-sm font-semibold text-[#111827]">Chưa có file dữ liệu?</p>
                      <p className="mt-0.5 text-xs leading-5 text-[#6B7280]">Tải file mẫu để điền đúng tên cột và định dạng dữ liệu hệ thống yêu cầu.</p>
                    </div>
                  </div>
                  <Button type="button" variant="outline" onClick={downloadTemplate} className="shrink-0 gap-2">
                    <Download size={15} /> Tải file Excel mẫu
                  </Button>
                </div>
              </div>
              <div className="rounded-lg bg-[#FFFBEB] px-4 py-3 text-xs leading-5 text-[#92400E]">
                <p className="font-semibold">Lưu ý trước khi Import</p>
                <p className="mt-1">Các cột bắt buộc gồm Mã cơ sở, Tên cơ sở, Loại hình cơ sở, Địa bàn hành chính và Địa chỉ chi tiết. Mã cơ sở không được trùng với dữ liệu hiện có hoặc các dòng khác trong file.</p>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-3 rounded-xl border border-[#E5E7EB] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]"><FileSpreadsheet size={20} /></div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#111827]">{selectedFile?.name}</p>
                    <p className="text-xs text-[#6B7280]">{previewRows.length} dòng dữ liệu được đọc từ file</p>
                  </div>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={startOver} className="gap-2"><RefreshCw size={14} /> Chọn file khác</Button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
                  <p className="text-xs font-medium text-[#6B7280]">Tổng số dòng</p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums text-[#111827]">{previewRows.length}</p>
                </div>
                <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-4">
                  <p className="flex items-center gap-1.5 text-xs font-medium text-[#15803D]"><CheckCircle2 size={14} /> Dòng hợp lệ</p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums text-[#166534]">{validRows.length}</p>
                </div>
                <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4">
                  <p className="flex items-center gap-1.5 text-xs font-medium text-[#B91C1C]"><XCircle size={14} /> Dòng lỗi</p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums text-[#991B1B]">{invalidRows.length}</p>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-[#E5E7EB]">
                <div className="flex items-center justify-between gap-3 border-b border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3">
                  <div>
                    <h3 className="text-sm font-semibold text-[#111827]">Xem trước dữ liệu</h3>
                    <p className="mt-0.5 text-xs text-[#6B7280]">Kiểm tra lỗi theo từng dòng trước khi xác nhận Import.</p>
                  </div>
                  <span className="hidden rounded-md bg-white px-2 py-1 text-xs text-[#6B7280] sm:inline">Tối đa 50 dòng hiển thị</span>
                </div>
                <div className="max-h-[42vh] overflow-auto">
                  <table className="w-full min-w-[1050px] border-collapse text-left text-xs">
                    <thead className="sticky top-0 z-10 bg-[#F9FAFB] text-[#6B7280]">
                      <tr>
                        <th className="border-b border-[#E5E7EB] px-3 py-2.5 font-semibold">Dòng</th>
                        <th className="border-b border-[#E5E7EB] px-3 py-2.5 font-semibold">Mã cơ sở</th>
                        <th className="border-b border-[#E5E7EB] px-3 py-2.5 font-semibold">Tên cơ sở</th>
                        <th className="border-b border-[#E5E7EB] px-3 py-2.5 font-semibold">Loại hình</th>
                        <th className="border-b border-[#E5E7EB] px-3 py-2.5 font-semibold">Địa bàn (ID)</th>
                        <th className="border-b border-[#E5E7EB] px-3 py-2.5 font-semibold">Địa chỉ</th>
                        <th className="border-b border-[#E5E7EB] px-3 py-2.5 font-semibold">Kết quả kiểm tra</th>
                      </tr>
                    </thead>
                    <tbody>
                      {previewRows.slice(0, 50).map((row) => (
                        <tr key={row.rowNumber} className={row.isValid ? "bg-white" : "bg-[#FFFBFB]"}>
                          <td className="border-b border-[#F3F4F6] px-3 py-3 tabular-nums text-[#6B7280]">{row.rowNumber}</td>
                          <td className="border-b border-[#F3F4F6] px-3 py-3 font-mono font-medium text-[#111827]">{displayValue(row.data.facilityCode)}</td>
                          <td className="max-w-56 border-b border-[#F3F4F6] px-3 py-3 text-[#374151]">{displayValue(row.data.name)}</td>
                          <td className="border-b border-[#F3F4F6] px-3 py-3 text-[#374151]">{displayValue(MOCK_FACILITY_TYPES.find((item) => item.id === row.data.facilityTypeId)?.name ?? row.data.facilityTypeId)}</td>
                          <td className="border-b border-[#F3F4F6] px-3 py-3 text-[#374151]">{displayValue(MOCK_ADMINISTRATIVE_UNITS.find((item) => item.id === row.data.administrativeUnitId)?.name ?? row.data.administrativeUnitId)}</td>
                          <td className="max-w-64 border-b border-[#F3F4F6] px-3 py-3 text-[#374151]">{displayValue(row.data.address)}</td>
                          <td className="border-b border-[#F3F4F6] px-3 py-3">
                            {row.isValid ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2 py-1 font-medium text-[#166534]"><CheckCircle2 size={13} /> Hợp lệ</span>
                            ) : (
                              <div className="min-w-52 space-y-1 text-[#B91C1C]">
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#FEE2E2] px-2 py-1 font-medium"><XCircle size={13} /> {row.errors.length} lỗi</span>
                                {row.errors.map((error, index) => <p key={`${row.rowNumber}-${index}`} className="leading-4">• {error}</p>)}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {previewRows.length > 50 && <p className="border-t border-[#E5E7EB] px-4 py-2 text-xs text-[#6B7280]">Đang hiển thị 50/{previewRows.length} dòng đầu tiên.</p>}
              </div>
              {previewRows.length > 0 && (
                <p className="text-xs text-[#6B7280]">Khi bấm Import, hệ thống chỉ thêm {validRows.length} dòng hợp lệ; {invalidRows.length} dòng lỗi sẽ được bỏ qua.</p>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="mx-auto flex max-w-xl flex-col items-center py-8 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#DCFCE7] text-[#16A34A]"><CheckCircle2 size={34} /></div>
              <h3 className="mt-5 text-xl font-semibold text-[#111827]">Import hoàn tất</h3>
              <p className="mt-2 text-sm leading-6 text-[#6B7280]">Các dòng hợp lệ đã được thêm vào danh bạ cơ sở PCCC.</p>
              <div className="mt-6 grid w-full grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-4">
                  <p className="text-xs font-medium text-[#15803D]">Đã thêm thành công</p>
                  <p className="mt-1 text-3xl font-semibold tabular-nums text-[#166534]">{importedCount}</p>
                </div>
                <div className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4">
                  <p className="text-xs font-medium text-[#6B7280]">Dòng bị bỏ qua</p>
                  <p className="mt-1 text-3xl font-semibold tabular-nums text-[#374151]">{invalidRows.length}</p>
                </div>
              </div>
              {invalidRows.length > 0 && <p className="mt-4 text-xs leading-5 text-[#92400E]">Có {invalidRows.length} dòng chưa được thêm do dữ liệu không hợp lệ. Bạn có thể chỉnh sửa file và thực hiện Import lại.</p>}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] bg-[#F9FAFB] px-5 py-3 sm:px-7">
          {step === 1 && <span className="text-xs text-[#9CA3AF]">Bước 1/3 · Tải file Excel</span>}
          {step === 2 && (
            <Button type="button" variant="ghost" onClick={startOver} className="gap-2"><ArrowLeft size={15} /> Quay lại</Button>
          )}
          {step === 3 && <span className="text-xs text-[#15803D]">Hoàn thành quy trình Import</span>}
          <div className="ml-auto flex items-center gap-2">
            {step === 1 && <Button type="button" variant="outline" onClick={onClose} disabled={isReading}>Hủy</Button>}
            {step === 2 && (
              <>
                <Button type="button" variant="outline" onClick={onClose}>Hủy</Button>
                <Button type="button" onClick={handleImport} disabled={validRows.length === 0} className="gap-2">
                  Import {validRows.length} dòng hợp lệ <ArrowRight size={15} />
                </Button>
              </>
            )}
            {step === 3 && <Button type="button" onClick={onClose}>Đóng</Button>}
          </div>
        </div>
      </div>
    </div>
  );
}

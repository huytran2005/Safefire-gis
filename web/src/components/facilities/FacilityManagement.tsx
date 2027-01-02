"use client";

import { useMemo, useState } from "react";
import { AlertCircle, Check, Eye, Info, X } from "lucide-react";
import { MOCK_ADMINISTRATIVE_UNITS, MOCK_FACILITIES, MOCK_FACILITY_TYPES, MOCK_ORGANIZATIONS } from "@/mocks/facilities.mock";
import type {
  Facility,
  FacilityFilter,
  FacilityFormValues,
  FacilityViewRole,
  SafetyStatus,
} from "@/types/facility";
import FacilityDetailModal from "./FacilityDetailModal";
import FacilityFilterBar from "./FacilityFilterBar";
import FacilityStatsCards from "./FacilityStatsCards";
import FacilityTable from "./FacilityTable";
import FacilityFormModal from "./FacilityFormModal";
import DeleteFacilityDialog from "./FacilityDialogDelete";
import FacilityImportModal from "./FacilityImportModal";

export interface FacilityManagementProps {
  role: FacilityViewRole;
}

type Notice = {
  type: "success" | "info" | "error";
  title: string;
  message: string;
} | null;

const INITIAL_FILTER: FacilityFilter = {
  keyword: "",
  facilityTypeId: "",
  administrativeUnitId: "",
  appendixCategory: "",
  safetyStatus: "",
  needsLegalUpdateOnly: false,
};

function toFacility(
  values: FacilityFormValues,
  id: number,
  currentFacilities: Facility[],
  previous?: Facility
): Facility {
  const facilityTypeId = Number(values.facilityTypeId);
  const administrativeUnitId = Number(values.administrativeUnitId);
  const parentFacilityId = values.parentFacilityId ?? null;
  const organizationId = values.organizationId ?? null;
  const facilityType = MOCK_FACILITY_TYPES.find((item) => item.id === facilityTypeId);
  const administrativeUnit = MOCK_ADMINISTRATIVE_UNITS.find((item) => item.id === administrativeUnitId);
  const organization = MOCK_ORGANIZATIONS.find((item) => item.id === organizationId);
  const parentFacility = currentFacilities.find((item) => item.id === parentFacilityId);

  const contacts = values.contacts.map((contact, index) => ({
    ...contact,
    id: contact.id ?? id * 1000 + index,
  }));
  if (contacts.length > 0 && !contacts.some((contact) => contact.isPrimary)) {
    contacts[0] = { ...contacts[0], isPrimary: true };
  }

  return {
    id,
    facilityCode: values.facilityCode.trim(),
    name: values.name.trim(),
    taxCode: values.taxCode?.trim() || undefined,
    economicType: values.economicType?.trim() || undefined,
    facilityTypeId,
    facilityTypeName: facilityType?.name ?? previous?.facilityTypeName ?? "Chưa phân loại",
    parentFacilityId,
    parentFacilityName: parentFacility?.name ?? null,
    administrativeUnitId,
    administrativeUnitName: administrativeUnit?.name ?? previous?.administrativeUnitName ?? "Chưa xác định",
    organizationId,
    organizationName: organization?.name ?? null,
    address: values.address.trim(),
    areaOrVolume: values.areaOrVolume ?? null,
    appendixCategory: values.appendixCategory || null,
    inspectionCycleMonths: values.inspectionCycleMonths ?? null,
    lastInspectedAt: values.lastInspectedAt || null,
    nextInspectionDueDate: values.nextInspectionDueDate || null,
    latitude: values.latitude ?? null,
    longitude: values.longitude ?? null,
    safetyStatus: values.safetyStatus,
    needsLegalUpdate: values.needsLegalUpdate,
    contacts,
    createdAt: previous?.createdAt ?? new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export default function FacilityManagement({ role }: FacilityManagementProps) {
  const canManage = role !== "LEADER";
  const [facilities, setFacilities] = useState<Facility[]>(MOCK_FACILITIES);
  const [filter, setFilter] = useState<FacilityFilter>(INITIAL_FILTER);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(null);
  const [editingFacility, setEditingFacility] = useState<Facility | null>(null);
  const [deletingFacility, setDeletingFacility] = useState<Facility | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  const stats = useMemo(() => {
    let safeCount = 0;
    let pendingCount = 0;
    let violationCount = 0;

    for (const item of facilities) {
      if (item.safetyStatus === "SAFE") safeCount += 1;
      else if (item.safetyStatus === "PENDING_INSPECTION") pendingCount += 1;
      else if (item.safetyStatus === "VIOLATION") violationCount += 1;
    }

    return {
      total: facilities.length,
      safeCount,
      pendingCount,
      violationCount,
    };
  }, [facilities]);

  const filteredFacilities = useMemo(() => {
    const q = filter.keyword.trim().toLowerCase();

    return facilities.filter((facility) => {
      if (q) {
        const matchesKeyword =
          facility.name.toLowerCase().includes(q) ||
          facility.facilityCode.toLowerCase().includes(q) ||
          (facility.taxCode?.toLowerCase().includes(q) ?? false) ||
          facility.address.toLowerCase().includes(q);
        if (!matchesKeyword) return false;
      }

      if (
        filter.facilityTypeId !== "" &&
        String(facility.facilityTypeId) !== filter.facilityTypeId
      ) {
        return false;
      }

      if (
        filter.administrativeUnitId !== "" &&
        String(facility.administrativeUnitId) !== filter.administrativeUnitId
      ) {
        return false;
      }

      if (
        filter.appendixCategory !== "" &&
        facility.appendixCategory !== filter.appendixCategory
      ) {
        return false;
      }

      if (
        filter.safetyStatus !== "" &&
        facility.safetyStatus !== filter.safetyStatus
      ) {
        return false;
      }

      if (filter.needsLegalUpdateOnly && !facility.needsLegalUpdate) {
        return false;
      }

      return true;
    });
  }, [facilities, filter]);

  const totalPages = Math.max(1, Math.ceil(filteredFacilities.length / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);

  const paginatedFacilities = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredFacilities.slice(start, start + pageSize);
  }, [filteredFacilities, safePage, pageSize]);

  const handleFilterChange = (nextFilter: FacilityFilter) => {
    setFilter(nextFilter);
    setPage(1);
  };

  const handleQuickFilter = (status: SafetyStatus | "") => {
    setFilter((current) => ({ ...current, safetyStatus: status }));
    setPage(1);
  };

  const handleResetFilter = () => {
    setFilter(INITIAL_FILTER);
    setPage(1);
  };

  const handlePageSizeChange = (nextSize: number) => {
    setPageSize(nextSize);
    setPage(1);
  };

  const handleRetry = () => {
    setError(null);
    setIsLoading(false);
  };

  const handleOpenCreate = () => {
    setNotice(null);
    setEditingFacility(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (facility: Facility) => {
    setSelectedFacility(null);
    setNotice(null);
    setEditingFacility(facility);
    setIsFormOpen(true);
  };

  const handleCreateOrUpdate = (values: FacilityFormValues) => {
    if (editingFacility) {
      setFacilities((current) =>
        current.map((facility) =>
          facility.id === editingFacility.id
            ? toFacility(values, editingFacility.id, current, editingFacility)
            : facility
        )
      );
      setNotice({
        type: "success",
        title: "Cập nhật cơ sở thành công",
        message: `Thông tin cơ sở "${values.name}" đã được cập nhật.`,
      });
    } else {
      setFacilities((current) => {
        const nextId = current.reduce((maxId, item) => Math.max(maxId, item.id), 0) + 1;
        return [toFacility(values, nextId, current), ...current];
      });
      setPage(1);
      setNotice({
        type: "success",
        title: "Thêm cơ sở thành công",
        message: `Cơ sở "${values.name}" đã được thêm vào danh bạ.`,
      });
    }
    setEditingFacility(null);
    setIsFormOpen(false);
  };

  const handleOpenDelete = (facility: Facility) => {
    setNotice(null);
    setDeletingFacility(facility);
  };

  const handleDeleteConfirm = () => {
    if (!deletingFacility) return;
    const deletedName = deletingFacility.name;
    setFacilities((current) => current.filter((facility) => facility.id !== deletingFacility.id));
    setDeletingFacility(null);
    setNotice({
      type: "success",
      title: "Xóa cơ sở thành công",
      message: `Cơ sở "${deletedName}" đã được xóa khỏi danh bạ.`,
    });
    setPage((currentPage) => Math.min(currentPage, Math.max(1, Math.ceil((filteredFacilities.length - 1) / pageSize))));
  };

  const handleImportValidRows = (rows: FacilityFormValues[]) => {
    if (rows.length === 0) return;
    setFacilities((current) => {
      let nextId = current.reduce((maxId, item) => Math.max(maxId, item.id), 0) + 1;
      const imported = rows.map((row) => toFacility(row, nextId++, current));
      return [...imported, ...current];
    });
    setPage(1);
    setNotice({
      type: "success",
      title: "Import cơ sở thành công",
      message: `Đã thêm ${rows.length} cơ sở hợp lệ từ file Excel vào danh bạ.`,
    });
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingFacility(null);
  };

  return (
    <div className="flex flex-col gap-5 text-[#111827]">
      {!canManage && (
        <div className="flex w-fit items-center gap-2 rounded-lg border border-[#FED7AA] bg-[#FFF7ED] px-3 py-1.5 text-xs font-medium text-[#C2410C]">
          <Eye size={14} className="shrink-0" />
          Chế độ Chỉ xem · Không có quyền Thêm / Sửa / Xóa cơ sở
        </div>
      )}

      <FacilityStatsCards
        total={stats.total}
        safeCount={stats.safeCount}
        pendingCount={stats.pendingCount}
        violationCount={stats.violationCount}
        activeStatus={filter.safetyStatus}
        onQuickFilter={handleQuickFilter}
      />

      {notice && (
        <div
          role="status"
          className={`flex items-start gap-3 rounded-lg border p-3 ${
            notice.type === "success"
              ? "border-[#A7F3D0] bg-[#ECFDF5]"
              : notice.type === "error"
                ? "border-[#FECACA] bg-[#FEF2F2]"
                : "border-[#BFDBFE] bg-[#EFF6FF]"
          }`}
        >
          {notice.type === "success" ? (
            <Check className="mt-0.5 shrink-0 text-[#059669]" size={18} />
          ) : notice.type === "error" ? (
            <AlertCircle className="mt-0.5 shrink-0 text-[#DC2626]" size={18} />
          ) : (
            <Info className="mt-0.5 shrink-0 text-[#2563EB]" size={18} />
          )}
          <div className="min-w-0 flex-1">
            <p
              className={`text-sm font-semibold ${
                notice.type === "success"
                  ? "text-[#047857]"
                  : notice.type === "error"
                    ? "text-[#B91C1C]"
                    : "text-[#1D4ED8]"
              }`}
            >
              {notice.title}
            </p>
            <p className="mt-0.5 text-sm text-[#4B5563]">{notice.message}</p>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Đóng thông báo"
            className="rounded p-0.5 text-[#6B7280] hover:bg-black/5"
          >
            <X size={17} />
          </button>
        </div>
      )}

      <FacilityFilterBar
        filter={filter}
        onChange={handleFilterChange}
        onReset={handleResetFilter}
        onOpenCreate={handleOpenCreate}
        onOpenImport={() => { setNotice(null); setIsImportOpen(true); }}
        canManage={canManage}
      />

      <FacilityTable
        items={paginatedFacilities}
        total={filteredFacilities.length}
        page={safePage}
        pageSize={pageSize}
        isLoading={isLoading}
        error={error}
        canManage={canManage}
        onPageChange={setPage}
        onPageSizeChange={handlePageSizeChange}
        onView={setSelectedFacility}
        onEdit={handleOpenEdit}
        onDelete={handleOpenDelete}
        onRetry={handleRetry}
      />

      <FacilityDetailModal
        facility={selectedFacility}
        isOpen={selectedFacility !== null}
        canManage={canManage}
        onClose={() => setSelectedFacility(null)}
        onEdit={handleOpenEdit}
      />

      {canManage && (
        <>
          <FacilityFormModal
            isOpen={isFormOpen}
            mode={editingFacility ? "edit" : "create"}
            initialData={editingFacility}
            existingFacilities={facilities}
            onClose={handleCloseForm}
            onSubmit={handleCreateOrUpdate}
          />
          <DeleteFacilityDialog
            facility={deletingFacility}
            isOpen={deletingFacility !== null}
            onCancel={() => setDeletingFacility(null)}
            onConfirm={handleDeleteConfirm}
          />
          <FacilityImportModal
            isOpen={isImportOpen}
            existingFacilities={facilities}
            onClose={() => setIsImportOpen(false)}
            onImport={handleImportValidRows}
          />
        </>
      )}
    </div>
  );
}

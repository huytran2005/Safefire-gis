"use client";

import { FileSpreadsheet, Plus, RotateCcw } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Checkbox } from "@/components/common/Checkbox";
import { SearchInput } from "@/components/common/SearchInput";
import {
  MOCK_ADMINISTRATIVE_UNITS,
  MOCK_APPENDIX_OPTIONS,
  MOCK_FACILITY_TYPES,
  MOCK_SAFETY_STATUS_OPTIONS,
} from "@/mocks/facilities.mock";
import type { CatalogOption, FacilityFilter } from "@/types/facility";

export interface FacilityFilterBarProps {
  filter: FacilityFilter;
  onChange: (nextFilter: FacilityFilter) => void;
  onReset: () => void;
  onOpenCreate: () => void;
  onOpenImport: () => void;
  canManage?: boolean;
  facilityTypes?: CatalogOption[];
  administrativeUnits?: CatalogOption[];
}

const SELECT_CLASS =
  "h-10 rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm text-[#111827] outline-none transition-colors focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]";

export default function FacilityFilterBar({
  filter,
  onChange,
  onReset,
  onOpenCreate,
  onOpenImport,
  canManage = true,
  facilityTypes = MOCK_FACILITY_TYPES,
  administrativeUnits = MOCK_ADMINISTRATIVE_UNITS,
}: FacilityFilterBarProps) {
  const hasActiveFilter =
    filter.keyword.trim() !== "" ||
    filter.facilityTypeId !== "" ||
    filter.administrativeUnitId !== "" ||
    filter.appendixCategory !== "" ||
    filter.safetyStatus !== "" ||
    filter.needsLegalUpdateOnly;

  const updateFilter = (patch: Partial<FacilityFilter>) => {
    onChange({ ...filter, ...patch });
  };

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-[#E5E7EB] bg-white p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <SearchInput
            value={filter.keyword}
            onChange={(e) => updateFilter({ keyword: e.target.value })}
            placeholder="Tìm theo tên, mã cơ sở, MST hoặc địa chỉ..."
            aria-label="Tìm kiếm cơ sở PCCC"
          />
        </div>

        {canManage && (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onOpenImport}
              className="gap-2"
            >
              <FileSpreadsheet size={16} />
              Import Excel
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={onOpenCreate}
              className="gap-2"
            >
              <Plus size={16} />
              Thêm cơ sở
            </Button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select
          value={filter.facilityTypeId}
          onChange={(e) => updateFilter({ facilityTypeId: e.target.value })}
          className={SELECT_CLASS}
          aria-label="Lọc theo loại hình cơ sở"
        >
          <option value="">Tất cả loại hình</option>
          {facilityTypes.map((type) => (
            <option key={type.id} value={String(type.id)}>
              {type.name}
            </option>
          ))}
        </select>

        <select
          value={filter.administrativeUnitId}
          onChange={(e) => updateFilter({ administrativeUnitId: e.target.value })}
          className={SELECT_CLASS}
          aria-label="Lọc theo địa bàn hành chính"
        >
          <option value="">Tất cả địa bàn</option>
          {administrativeUnits.map((unit) => (
            <option key={unit.id} value={String(unit.id)}>
              {unit.name}
            </option>
          ))}
        </select>

        <select
          value={filter.appendixCategory}
          onChange={(e) => updateFilter({ appendixCategory: e.target.value })}
          className={SELECT_CLASS}
          aria-label="Lọc theo phụ lục Nghị định 136"
        >
          <option value="">Tất cả phụ lục NĐ 136</option>
          {MOCK_APPENDIX_OPTIONS.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>

        <select
          value={filter.safetyStatus}
          onChange={(e) => updateFilter({ safetyStatus: e.target.value })}
          className={SELECT_CLASS}
          aria-label="Lọc theo trạng thái an toàn"
        >
          <option value="">Tất cả trạng thái</option>
          {MOCK_SAFETY_STATUS_OPTIONS.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>

        <Checkbox
          id="needs-legal-update-only"
          checked={filter.needsLegalUpdateOnly}
          onCheckedChange={(checked) =>
            updateFilter({ needsLegalUpdateOnly: checked })
          }
          label="Cần cập nhật pháp lý"
          className="ml-0 select-none sm:ml-1"
        />

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onReset}
          disabled={!hasActiveFilter}
          className="ml-auto gap-1.5 text-[#4B5563]"
        >
          <RotateCcw size={14} />
          Xóa lọc
        </Button>
      </div>
    </div>
  );
}

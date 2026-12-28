"use client";

import { useCallback, useMemo, useState } from "react";
import { FilterPanel } from "@/app/inspector/ban-do/components/FilterPanel";
import { MapCanvas } from "@/app/inspector/ban-do/components/MapCanvas";
import { QuickViewPopup } from "@/app/inspector/ban-do/components/QuickViewPopup";
import { SearchSuggestions } from "@/app/inspector/ban-do/components/SearchSuggestions";
import { EmptyState } from "@/app/inspector/ban-do/components/EmptyState";
import {
  FACILITIES,
  FIRE_HYDRANTS,
  type Facility,
  type FilterKey,
} from "@/app/inspector/ban-do/data/gis-data";

export default function GISMapPage() {
  const [selected, setSelected] = useState<Facility | null>(null);
  const [popupOpen, setPopupOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [showHydrantLayer, setShowHydrantLayer] = useState(false);
  const [filters, setFilters] = useState<{
    district: string;
    ward: string;
    type: string;
    status: string;
  }>({
    district: "Tất cả Quận/Huyện",
    ward: "Tất cả Phường/Xã",
    type: "Tất cả loại hình",
    status: "",
  });

  const onFilterChange = useCallback(
    (key: FilterKey, value: string) => {
      setFilters((prev) => {
        const next = { ...prev, [key]: value };
        if (key === "district" && value === "Tất cả Quận/Huyện") {
          next.ward = "Tất cả Phường/Xã";
        }
        return next;
      });
      setSearchOpen(false);
    },
    [],
  );

  const onApply = useCallback(() => {
    setSearchOpen(false);
  }, []);

  const onResetFilters = useCallback(() => {
    setFilters({
      district: "Tất cả Quận/Huyện",
      ward: "Tất cả Phường/Xã",
      type: "Tất cả loại hình",
      status: "",
    });
    setSearchQuery("");
    setSearchOpen(false);
    setSelected(null);
    setPopupOpen(false);
  }, []);

  const filtered = useMemo(() => {
    return FACILITIES.filter((f) => {
      if (
        filters.district !== "Tất cả Quận/Huyện" &&
        f.district !== filters.district
      ) {
        return false;
      }
      if (filters.ward !== "Tất cả Phường/Xã" && f.ward !== filters.ward) {
        return false;
      }
      if (filters.type !== "Tất cả loại hình" && f.type !== filters.type) {
        return false;
      }
      if (filters.status && f.status !== filters.status) {
        return false;
      }
      return true;
    });
  }, [filters]);

  const suggestions = useMemo(() => {
    if (!searchQuery) return [];
    const q = searchQuery.toLowerCase();
    return filtered.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.code.toLowerCase().includes(q) ||
        f.address.toLowerCase().includes(q),
    );
  }, [searchQuery, filtered]);

  const isEmpty = filtered.length === 0 && searchQuery === "";

  const onSelectFacility = useCallback((f: Facility) => {
    setSelected(f);
    setPopupOpen(true);
    setSearchOpen(false);
  }, []);

  const onViewDetail = useCallback(() => {
    setPopupOpen(false);
  }, []);

  const onLocate = useCallback((f: Facility) => {
    setSelected(f);
    setPopupOpen(true);
    setSearchOpen(false);
  }, []);

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    setSearchOpen(Boolean(value));
  }, []);

  return (
    <div className="flex-1 flex flex-col gap-[1.5rem] min-h-0">
      <div className="flex-1 flex gap-[1.5rem] min-h-0">
        <FilterPanel
          collapsed={collapsed}
          onToggle={() => setCollapsed((c) => !c)}
          district={filters.district}
          ward={filters.ward}
          type={filters.type}
          status={filters.status}
          onChange={onFilterChange}
          onApply={onApply}
          onReset={onResetFilters}
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
        />
        <div className="flex-1 relative min-w-0 min-h-0">
          <MapCanvas
            facilities={filtered}
            hydrants={FIRE_HYDRANTS}
            selected={selected}
            onSelect={onSelectFacility}
            showHydrantLayer={showHydrantLayer}
            onToggleHydrant={() => setShowHydrantLayer((h) => !h)}
          />
          {isEmpty && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/60 backdrop-blur-sm">
              <EmptyState onReset={onResetFilters} />
            </div>
          )}
        </div>
      </div>

      {searchOpen && (
        <SearchSuggestions
          open={searchOpen}
          query={searchQuery}
          results={suggestions}
          onSelect={onLocate}
          onClose={() => setSearchOpen(false)}
        />
      )}

      {/* QuickViewPopup render sau SearchSuggestions để nằm trên cùng DOM */}
      {popupOpen && selected && (
        <QuickViewPopup
          open={popupOpen}
          facility={selected}
          onClose={() => {
            setPopupOpen(false);
            setSelected(null);
          }}
          onViewDetail={onViewDetail}
        />
      )}
    </div>
  );
}

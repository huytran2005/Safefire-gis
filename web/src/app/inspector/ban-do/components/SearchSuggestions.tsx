"use client";

import * as React from "react";
import { MapPin, X } from "lucide-react";
import { type Facility } from "@/app/inspector/ban-do/data/gis-data";

export interface SearchSuggestionsProps {
  open: boolean;
  query: string;
  results: Facility[];
  onSelect: (facility: Facility) => void;
  onClose: () => void;
}

export const SearchSuggestions: React.FC<SearchSuggestionsProps> = ({
  open,
  query,
  results,
  onSelect,
  onClose,
}) => {
  if (!open) return null;

  const filtered = results.filter(
    (f) =>
      f.name.toLowerCase().includes(query.toLowerCase()) ||
      f.code.toLowerCase().includes(query.toLowerCase()) ||
      f.address.toLowerCase().includes(query.toLowerCase()),
  );

  if (filtered.length === 0) {
    return (
      <div
        className="fixed z-[55] flex w-[20rem] flex-col rounded-[12px] border border-[#E5E7EB] bg-white shadow-xl"
        style={{ top: "6rem", right: "2rem" }}
      >
        <div className="px-4 py-3 border-b border-[#E5E7EB]">
          <p className="text-[#374151] text-xs">Không có kết quả phù hợp</p>
        </div>
        <div className="px-4 py-3">
          <button
            onClick={onClose}
            className="w-full py-2 px-3 rounded-[6px] text-sm text-[#2563EB] hover:bg-[#EFF6FF] transition-colors"
          >
            Đóng
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed z-[55] flex w-[20rem] flex-col rounded-[12px] border border-[#E5E7EB] bg-white shadow-xl"
      style={{ top: "6rem", right: "2rem" }}
    >
      <div className="px-4 py-3 border-b border-[#E5E7EB] flex items-center justify-between">
        <p className="text-[#111827] font-semibold text-sm">Kết quả gợi ý</p>
        <button
          onClick={onClose}
          aria-label="Đóng gợi ý"
          className="p-1 text-[#374151] hover:text-[#111827] rounded hover:bg-[#F9FAFB]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="max-h-[24rem] overflow-y-auto">
        {filtered.map((f) => (
          <button
            key={f.id}
            onClick={() => {
              onSelect(f);
              onClose();
            }}
            className="flex items-center gap-3 w-full px-4 py-3 text-left text-sm transition-colors hover:bg-[#F9FAFB] border-b border-[#F3F4F6] last:border-b-0"
          >
            <MapPin className="h-3.5 w-3.5 text-[#374151]" />
            <div className="flex-1">
              <p className="text-[#111827] font-medium text-sm leading-tight">
                {f.name}
              </p>
              <p className="text-[#6B7280] text-[11px]">
                {f.code} · {f.address}
              </p>
            </div>
          </button>
        ))}
      </div>
      <div className="px-4 py-3 border-t border-[#E5E7EB]">
        <button
          onClick={onClose}
          className="w-full py-2 px-3 rounded-[6px] text-sm text-[#2563EB] hover:bg-[#EFF6FF] transition-colors"
        >
          Đóng
        </button>
      </div>
    </div>
  );
};

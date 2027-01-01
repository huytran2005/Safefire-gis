"use client";

import type { ReactNode } from "react";
import { AlertTriangle, Building2, Clock, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SafetyStatus } from "@/types/facility";

export interface FacilityStatsCardsProps {
  total: number;
  safeCount: number;
  pendingCount: number;
  violationCount: number;
  activeStatus?: string;
  onQuickFilter?: (status: SafetyStatus | "") => void;
}

interface StatCardConfig {
  key: string;
  title: string;
  value: number;
  status: SafetyStatus | "";
  icon: ReactNode;
  color: string;
  background: string;
  activeRing: string;
}

export default function FacilityStatsCards({
  total,
  safeCount,
  pendingCount,
  violationCount,
  activeStatus = "",
  onQuickFilter,
}: FacilityStatsCardsProps) {
  const cards: StatCardConfig[] = [
    {
      key: "total",
      title: "Tổng cơ sở",
      value: total,
      status: "",
      icon: <Building2 size={20} />,
      color: "#2563EB",
      background: "#DBEAFE",
      activeRing: "border-[#2563EB] ring-2 ring-[#2563EB]/20",
    },
    {
      key: "safe",
      title: "An toàn",
      value: safeCount,
      status: "SAFE",
      icon: <ShieldCheck size={20} />,
      color: "#059669",
      background: "#D1FAE5",
      activeRing: "border-[#059669] ring-2 ring-[#059669]/20",
    },
    {
      key: "pending",
      title: "Chờ kiểm tra",
      value: pendingCount,
      status: "PENDING_INSPECTION",
      icon: <Clock size={20} />,
      color: "#D97706",
      background: "#FEF3C7",
      activeRing: "border-[#D97706] ring-2 ring-[#D97706]/20",
    },
    {
      key: "violation",
      title: "Đang vi phạm",
      value: violationCount,
      status: "VIOLATION",
      icon: <AlertTriangle size={20} />,
      color: "#DC2626",
      background: "#FEE2E2",
      activeRing: "border-[#DC2626] ring-2 ring-[#DC2626]/20",
    },
  ];

  const handleSelect = (status: SafetyStatus | "") => {
    if (!onQuickFilter) return;
    const nextStatus = status !== "" && activeStatus === status ? "" : status;
    onQuickFilter(nextStatus);
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const isActive =
          card.status === "" ? activeStatus === "" : activeStatus === card.status;

        return (
          <button
            key={card.key}
            type="button"
            aria-pressed={isActive}
            onClick={() => handleSelect(card.status)}
            className={cn(
              "flex items-center gap-3 rounded-lg border bg-white p-4 text-left transition-all",
              isActive
                ? card.activeRing
                : "border-[#E5E7EB] hover:border-[#D1D5DB] hover:bg-[#FAFAFC]",
              onQuickFilter ? "cursor-pointer" : "cursor-default"
            )}
          >
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg"
              style={{ color: card.color, backgroundColor: card.background }}
            >
              {card.icon}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#6B7280]">{card.title}</p>
              <p className="mt-0.5 text-2xl font-bold leading-tight text-[#111827]">
                {card.value}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}

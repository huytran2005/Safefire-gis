"use client";

import * as React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/common/Button";

export interface EmptyStateProps {
  onReset: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ onReset }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full w-full rounded-8 border-2 border-dashed border-[#E5E7EB] bg-[#F9FAFB] p-10">
      <div className="flex items-center justify-center w-[64px] h-[64px] rounded-full border border-[#E5E7EB] bg-white mb-4">
        <AlertTriangle className="h-8 w-8 text-[#D97706]" />
      </div>
      <h3 className="text-[#111827] font-semibold text-sm mb-1">Không có kết quả</h3>
      <p className="text-[#6B7280] text-xs text-center mb-6 max-w-xs">
        Không tìm thấy cơ sở nào phù hợp với các bộ lọc đã chọn.
      </p>
      <Button size="sm" onClick={onReset}>
        <RefreshCw className="h-3.5 w-3.5 mr-2" />
        Đặt lại bộ lọc
      </Button>
    </div>
  );
};

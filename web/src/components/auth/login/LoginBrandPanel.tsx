"use client";

import * as React from "react";
import { Logo } from "@/components/common/Logo";

export const LoginBrandPanel = () => (
  <div className="flex h-full flex-col justify-between p-[72px] text-white">
    {/* Phần trên: logo + tên hệ thống */}
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <Logo accent="white" accentSoft="rgba(255,255,255,0.2)" />
        <div className="flex flex-col leading-none">
          <span className="text-[20px] font-semibold">PCCC GTEL</span>
          <span className="text-[11px] font-medium opacity-90 uppercase tracking-wider">
            Hệ thống quản lý PCCC
          </span>
        </div>
      </div>
    </div>

    {/* Phần giữa: eyebrow, headline, mô tả, danh sách */}
    <div className="flex-1 flex flex-col">
      <span className="text-[12px] font-semibold uppercase tracking-wider opacity-90">
        Nền tảng quản lý nghiệp vụ PCCC
      </span>
      <h2 className="mt-2 text-[40px] font-bold leading-[48px] tracking-tight">
        Chủ động quản lý.<br />
        An toàn từng địa bàn.
      </h2>
      <p className="mt-4 text-[16px] font-normal leading-relaxed max-w-[470px] opacity-90">
        Số hóa hồ sơ cơ sở, kế hoạch kiểm tra và công tác giám sát an toàn phòng cháy,
        chữa cháy trên một nền tảng thống nhất.
      </p>
      <div className="mt-6 flex flex-col gap-3 text-[14px] font-medium opacity-90">
        <div className="flex items-start gap-2">
          <span className="flex-shrink-0 mt-[2px]">01</span>
          <span>Quản lý hồ sơ cơ sở &amp; dữ liệu GIS</span>
        </div>
        <div className="flex items-start gap-2">
          <span className="flex-shrink-0 mt-[2px]">02</span>
          <span>Lập kế hoạch và phê duyệt kiểm tra</span>
        </div>
        <div className="flex items-start gap-2">
          <span className="flex-shrink-0 mt-[2px]">03</span>
          <span>Theo dõi vi phạm và khắc phục</span>
        </div>
      </div>
    </div>

    {/* Phần dưới: chân cột */}
    <p className="text-[11px] font-medium opacity-70 uppercase tracking-tighter">
      Hệ thống quản lý cơ sở thuộc diện kiểm tra PCCC
    </p>
  </div>
);

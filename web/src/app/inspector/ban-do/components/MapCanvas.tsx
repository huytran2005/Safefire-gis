"use client";

import * as React from "react";
import { Droplets } from "lucide-react";
import { Button } from "@/components/common/Button";
import { cn } from "@/lib/utils";
import {
  type Facility,
  type FireHydrant,
  STATUS_CONFIG,
} from "@/app/inspector/ban-do/data/gis-data";

interface MapMarkerProps {
  facility: Facility;
  selected: boolean;
  hovered: boolean;
  onClick: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  style?: React.CSSProperties;
}

const MapMarker: React.FC<MapMarkerProps> = ({
  facility,
  selected,
  hovered,
  onClick,
  onMouseEnter,
  onMouseLeave,
  style,
}) => {
  const status = STATUS_CONFIG[facility.status];
  const size = selected || hovered ? 12 : 10;

  return (
    <button
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className="absolute flex items-center justify-center rounded-full border-2 border-white shadow-sm transition-all duration-200 focus:outline-none"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        backgroundColor: status.dot,
        borderColor: selected ? "#FFFFFF" : "transparent",
        ...style,
      }}
      aria-label={facility.name}
      title={facility.name}
    />
  );
}

interface MapCanvasProps {
  facilities: Facility[];
  hydrants: FireHydrant[];
  selected: Facility | null;
  onSelect: (facility: Facility) => void;
  showHydrantLayer: boolean;
  onToggleHydrant: () => void;
}

export const MapCanvas: React.FC<MapCanvasProps> = ({
  facilities,
  hydrants,
  selected,
  onSelect,
  showHydrantLayer,
  onToggleHydrant,
}) => {
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);

  // Tính bounds từ dữ liệu để chuẩn hóa tọa độ lên canvas SVG
  const lats = facilities.map((f) => f.lat);
  const lngs = facilities.map((f) => f.lng);
  const minLat = Math.min(...lats) - 0.002;
  const maxLat = Math.max(...lats) + 0.002;
  const minLng = Math.min(...lngs) - 0.002;
  const maxLng = Math.max(...lngs) + 0.002;

  const VIEW_W = 975;
  const VIEW_H = 896;
  const PAD = 60;

  const normalize = (lat: number, lng: number) => {
    const x = PAD + ((lng - minLng) / (maxLng - minLng)) * (VIEW_W - 2 * PAD);
    const y =
      VIEW_H -
      (PAD + ((lat - minLat) / (maxLat - minLat)) * (VIEW_H - 2 * PAD));
    return { x, y };
  };

  const handleMarkerClick = (f: Facility) => {
    setHoveredId(null);
    onSelect(f);
  };

  return (
    <div
      className="relative flex-1 min-h-[896px] rounded-8 border border-[#E5E7EB] bg-white overflow-hidden"
      role="region"
      aria-label="Bản đồ số GIS"
    >
      {/* SVG nền minh họa (đường phố, khối, sông) */}
      <svg
        className="absolute inset-0 w-full h-full block"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="riverGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="100%" stopColor="#BFDBFE" />
          </linearGradient>
        </defs>

        {/* Nền khối thành */}
        <rect width={VIEW_W} height={VIEW_H} fill="#FFFFFF" />

        {/* Sông (minh họa) */}
        <path
          d="M 0 620 Q 250 700 520 540 Q 800 400 975 340 Q 975 975 975 975 L 0 975 L 0 620 Z"
          fill="url(#riverGrad)"
          opacity={0.6}
        />

        {/* Đường ngang (minh họa phố) */}
        <rect x="20" y="120" width={VIEW_W - 40} height="10" rx="4" fill="#F3F4F6" />
        <rect x="20" y="290" width={VIEW_W - 40} height="10" rx="4" fill="#F3F4F6" />
        <rect x="20" y="460" width={VIEW_W - 40} height="10" rx="4" fill="#F3F4F6" />
        <rect x="20" y="630" width={VIEW_W - 40} height="10" rx="4" fill="#F3F4F6" />

        {/* Đường dọc (minh họa phố) */}
        <rect x="200" y="20" width="10" height={VIEW_H - 40} rx="4" fill="#F3F4F6" />
        <rect x="450" y="20" width="10" height={VIEW_H - 40} rx="4" fill="#F3F4F6" />
        <rect x="720" y="20" width="10" height={VIEW_H - 40} rx="4" fill="#F3F4F6" />
        <rect x="950" y="20" width="10" height={VIEW_H - 40} rx="4" fill="#F3F4F6" />

        {/* Điểm đánh số thống kê (theo Figma) */}
        {[
          { label: "45", x: 240, y: 210 },
          { label: "18", x: 640, y: 190 },
          { label: "12", x: 350, y: 580 },
          { label: "8", x: 780, y: 630 },
        ].map((m) => (
          <g key={m.label}>
            <circle
              cx={m.x}
              cy={m.y}
              r="22"
              fill="#F9FAFB"
              stroke="#E5E7EB"
              strokeWidth="1"
            />
            <text
              x={m.x}
              y={m.y + 5}
              textAnchor="middle"
              fontSize="13"
              fontWeight="600"
              fill="#111827"
            >
              {m.label}
            </text>
          </g>
        ))}
      </svg>

      {/* Các điểm cơ sở trên bản đồ */}
      {facilities.map((f) => {
        const { x, y } = normalize(f.lat, f.lng);
        return (
          <MapMarker
            key={f.id}
            facility={f}
            selected={selected?.id === f.id}
            hovered={hoveredId === f.id}
            onClick={() => handleMarkerClick(f)}
            onMouseEnter={() => setHoveredId(f.id)}
            onMouseLeave={() => setHoveredId(null)}
            style={{ left: `${x}px`, top: `${y}px` }}
          />
        );
      })}

      {/* Lớp trụ nước PCCC (bật/tắt) */}
      {showHydrantLayer && (
        <>
          {hydrants.map((h) => {
            const { x, y } = normalize(h.lat, h.lng);
            return (
              <button
                key={h.id}
                onClick={() => {
                  setHoveredId(null);
                  onSelect(hydrantFacility(h));
                }}
                className="absolute flex items-center justify-center rounded-full border-2 border-white shadow-sm bg-[#2563EB] text-white"
                style={{
                  width: "10px",
                  height: "10px",
                  left: `${x}px`,
                  top: `${y}px`,
                }}
                aria-label={h.name}
                title={h.name}
              >
                <Droplets className="h-3 w-3" />
              </button>
            );
          })}
          {/* Panel lớp dữ liệu trụ nước (góc trên phải) */}
          <div className="absolute top-[1rem] right-[1rem] w-[13.75rem] rounded-[8px] border border-[#E5E7EB] bg-white shadow-sm z-10">
            <div className="flex items-center justify-between px-3 py-2 border-b border-[#E5E7EB]">
              <span className="text-[#111827] font-semibold text-xs">Lớp Trụ nước PCCC</span>
              <Button
                variant="outline"
                size="sm"
                onClick={onToggleHydrant}
                className="h-[22px] px-2 text-[11px] border-[#E5E7EB] hover:bg-[#F9FAFB]"
              >
                Tắt lớp
              </Button>
            </div>
            <div className="p-3 space-y-2">
              {hydrants.map((h) => (
                <div
                  key={h.id}
                  className="flex items-center gap-2 cursor-pointer hover:bg-[#EFF6FF] rounded-[6px] p-1.5 transition-colors"
                >
                  <Droplets className="h-3 w-3 text-[#2563EB]" />
                  <div className="flex-1">
                    <p className="text-[#111827] text-[11px] font-medium leading-tight">
                      {h.code} — {h.name}
                    </p>
                    <p className="text-[#6B7280] text-[10px]">{h.address}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Chú ý hình hiệu (góc dưới trái) */}
      <div className="absolute bottom-[1rem] left-[1rem] flex flex-col gap-1.5 z-10">
        {[
          { label: "Đạt chuẩn", color: STATUS_CONFIG.safe.dot },
          { label: "Cảnh báo", color: STATUS_CONFIG.warning.dot },
          { label: "Vi phạm", color: STATUS_CONFIG.violation.dot },
          { label: "Trụ nước PCCC", color: "#2563EB" },
        ].map((item) => (
          <div
            key={item.label}
            className="flex items-center gap-2"
          >
            <div
              className={cn(
                "w-[10px] h-[10px] rounded-full border border-current shrink-0",
                item.label === "Trụ nước PCCC"
                  ? "text-[#2563EB] border-[#2563EB]"
                  : item.color === "#16A34A"
                    ? "text-[#16A34A] border-[#16A34A]"
                    : item.color === "#D97706"
                      ? "text-[#D97706] border-[#D97706]"
                      : "text-[#DC2626] border-[#DC2626]",
              )}
            />
            <span className="text-[#374151] text-[11px]">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// Áp xạ trụ nước thành đối tượng Facility tạm để sử dụng onSelect chung
const hydrantFacility = (h: FireHydrant): Facility => ({
  id: h.id,
  code: h.code,
  name: h.name,
  address: h.address,
  district: "",
  ward: "",
  type: "Trụ nước PCCC",
  status: "safe",
  nextInspection: h.lastCheck,
  lat: h.lat,
  lng: h.lng,
  phone: "",
  manager: "",
});

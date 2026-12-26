
"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";

interface AuditLogEntry {
  id: string;
  timestamp: string;
  userName: string;
  userEmail: string;
  action: string;
  actionDetail: string;
  ipAddress: string;
  beforeData: Record<string, unknown> | null;
  afterData: Record<string, unknown> | null;
}

const INITIAL_LOGS: AuditLogEntry[] = [
  {
    id: "LOG-98413",
    timestamp: "20/05/2025 08:42:01",
    userName: "minh.anh",
    userEmail: "minh.anh@example.com",
    action: "Đăng nhập thành công",
    actionDetail: "Đăng nhập thành công",
    ipAddress: "192.0.2.14",
    beforeData: null,
    afterData: { session: "web", result: "success" },
  },
  {
    id: "LOG-98412",
    timestamp: "20/05/2025 08:36:18",
    userName: "minh.anh",
    userEmail: "minh.anh@example.com",
    action: "Cập nhật vai trò tài khoản thanh.linh",
    actionDetail: "Cập nhật vai trò tài khoản thanh.linh (UC26)",
    ipAddress: "192.0.2.14",
    beforeData: { role: "INSPECTOR", unit: "Sơn Trà" },
    afterData: { role: "LEADER", unit: "Toàn TP" },
  },
  {
    id: "LOG-98411",
    timestamp: "19/05/2025 17:30:45",
    userName: "Hệ thống",
    userEmail: "system@pccc.gov.vn",
    action: "Hoàn tất bản sao lưu tự động",
    actionDetail: "Hoàn tất bản sao lưu tự động (UC32)",
    ipAddress: "—",
    beforeData: null,
    afterData: {
      file: "pccc_2025-05-19_1730.bak",
      size: "248 MB",
    },
  },
  {
    id: "LOG-98410",
    timestamp: "19/05/2025 15:18:23",
    userName: "minh.anh",
    userEmail: "minh.anh@example.com",
    action: "Cập nhật danh mục loại cơ sở CS-005",
    actionDetail: "Cập nhật danh mục loại cơ sở CS-005 (UC28)",
    ipAddress: "192.0.2.14",
    beforeData: {
      code: "CS-005",
      levelType: "Nhà ở riêng lẻ",
    },
    afterData: {
      code: "CS-005",
      levelType: "Nhà ở kết hợp kinh doanh",
    },
  },
  {
    id: "LOG-98409",
    timestamp: "19/05/2025 14:10:52",
    userName: "hoang.nam",
    userEmail: "hoang.nam@example.com",
    action: "Đăng nhập thành công",
    actionDetail: "Đăng nhập thành công",
    ipAddress: "198.51.100.23",
    beforeData: null,
    afterData: {
      session: "web",
      result: "success",
    },
  },
  {
    id: "LOG-98408",
    timestamp: "19/05/2025 10:25:02",
    userName: "minh.anh",
    userEmail: "minh.anh@example.com",
    action: "Khóa tài khoản quoc.huy",
    actionDetail: "Khóa tài khoản quoc.huy (UC26)",
    ipAddress: "192.0.2.14",
    beforeData: {
      accountStatus: "ACTIVE",
    },
    afterData: {
      accountStatus: "LOCKED",
      lockReason: "Cán bộ chuyển công tác sang đơn vị khác",
    },
  },
  {
    id: "LOG-98407",
    timestamp: "16/05/2025 09:40:11",
    userName: "minh.anh",
    userEmail: "minh.anh@example.com",
    action: "Cập nhật ma trận RBAC",
    actionDetail: "Cập nhật ma trận RBAC (UC27)",
    ipAddress: "192.0.2.14",
    beforeData: {
      LEADER: { export: false },
    },
    afterData: {
      LEADER: { export: true },
    },
  },
  {
    id: "LOG-98406",
    timestamp: "14/05/2025 16:31:34",
    userName: "thu.ha",
    userEmail: "thu.ha@example.com",
    action: "Đăng xuất",
    actionDetail: "Đăng xuất",
    ipAddress: "203.0.113.31",
    beforeData: null,
    afterData: {
      session: "web",
      result: "ended",
    },
  },
];

const PAGE_SIZE = 8;

const FILTER_CLASS =
  "h-9 w-full rounded-md border border-[#E5E7EB] bg-white px-3 text-xs text-[#111827] outline-none transition placeholder:text-[#9CA3AF] focus:border-[#6D28D9] focus:ring-2 focus:ring-[#6D28D9]/15";

function parseDateText(value: string) {
  const match = value.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);

  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);

  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return Date.UTC(year, month - 1, day);
}

function parseTimestampDate(timestamp: string) {
  const match = timestamp.match(/^(\d{2})\/(\d{2})\/(\d{4})/);

  if (!match) return null;

  return Date.UTC(
    Number(match[3]),
    Number(match[2]) - 1,
    Number(match[1]),
  );
}

function formatPayload(data: Record<string, unknown> | null) {
  if (!data) return "—";

  return JSON.stringify(data, null, 2);
}

function quoteCsv(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

function downloadCsv(
  fileName: string,
  headers: string[],
  rows: string[],
) {
  const csv = "\uFEFF" + [headers.join(","), ...rows].join("\r\n");

  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;

  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function AuditLogTab() {
  const [keyword, setKeyword] = useState("");
  const [fromDate, setFromDate] = useState("14/05/2025");
  const [toDate, setToDate] = useState("20/05/2025");

  const [appliedFilters, setAppliedFilters] = useState({
    keyword: "",
    fromDate: "14/05/2025",
    toDate: "20/05/2025",
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [detailEntry, setDetailEntry] =
    useState<AuditLogEntry | null>(null);

  const filteredLogs = useMemo(() => {
    const normalizedKeyword = appliedFilters.keyword
      .trim()
      .toLowerCase();

    const fromValue = parseDateText(appliedFilters.fromDate);
    const toValue = parseDateText(appliedFilters.toDate);

    return INITIAL_LOGS.filter((entry) => {
      const searchable = [
        entry.id,
        entry.timestamp,
        entry.userName,
        entry.userEmail,
        entry.action,
        entry.actionDetail,
        entry.ipAddress,
      ]
        .join(" ")
        .toLowerCase();

      const matchKeyword = searchable.includes(normalizedKeyword);

      const entryDate = parseTimestampDate(entry.timestamp);

      const matchFrom =
        fromValue === null ||
        entryDate === null ||
        entryDate >= fromValue;

      const matchTo =
        toValue === null ||
        entryDate === null ||
        entryDate <= toValue;

      return matchKeyword && matchFrom && matchTo;
    });
  }, [appliedFilters]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredLogs.length / PAGE_SIZE),
  );

  const safePage = Math.min(currentPage, totalPages);

  const paginatedLogs = filteredLogs.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const startItem =
    filteredLogs.length === 0
      ? 0
      : (safePage - 1) * PAGE_SIZE + 1;

  const endItem = Math.min(
    safePage * PAGE_SIZE,
    filteredLogs.length,
  );

  function applyFilters() {
    setAppliedFilters({
      keyword,
      fromDate,
      toDate,
    });

    setCurrentPage(1);
  }

  function clearFilters() {
    setKeyword("");
    setFromDate("");
    setToDate("");

    setAppliedFilters({
      keyword: "",
      fromDate: "",
      toDate: "",
    });

    setCurrentPage(1);
  }

  function exportLogLine(entry: AuditLogEntry) {
    downloadCsv(
      `${entry.id}.csv`,
      [
        "Mã nhật ký",
        "Thời gian",
        "User",
        "Email",
        "Hành động",
        "IP",
        "Before",
        "After",
      ],
      [
        [
          entry.id,
          entry.timestamp,
          entry.userName,
          entry.userEmail,
          entry.actionDetail,
          entry.ipAddress,
          entry.beforeData
            ? JSON.stringify(entry.beforeData)
            : "",
          entry.afterData
            ? JSON.stringify(entry.afterData)
            : "",
        ]
          .map(quoteCsv)
          .join(","),
      ],
    );
  }

  return (
    <div className="px-4 py-5 text-[#111827] sm:px-6 lg:px-8">
      <section>
        {/* Tiêu đề nội dung */}
        <div>
          <h3 className="text-base font-semibold tracking-tight">
            Nhật ký hệ thống
          </h3>

          <p className="mt-1 text-[11px] leading-relaxed text-[#6B7280]">
            Theo dõi các thao tác quản trị và sự kiện truy cập.
          </p>
        </div>

        {/* Bộ lọc */}
        <div className="mt-3 grid grid-cols-1 items-center gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(210px,1fr)_165px_165px_auto_auto]">
          <div className="relative min-w-0">
            <Search
              size={15}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]"
            />

            <input
              type="search"
              aria-label="Tìm User, hành động hoặc IP"
              placeholder="Tìm User, hành động hoặc IP..."
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") applyFilters();
              }}
              className={`${FILTER_CLASS} pl-9`}
            />
          </div>

          <label className="flex h-9 min-w-0 items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-3 text-xs text-[#6B7280] transition focus-within:border-[#6D28D9] focus-within:ring-2 focus-within:ring-[#6D28D9]/15">
            <span className="shrink-0">Từ ngày:</span>

            <input
              aria-label="Từ ngày"
              placeholder="dd/mm/yyyy"
              value={fromDate}
              onChange={(event) => setFromDate(event.target.value)}
              className="h-full w-full min-w-0 bg-transparent text-xs text-[#111827] outline-none placeholder:text-[#9CA3AF]"
            />
          </label>

          <label className="flex h-9 min-w-0 items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-3 text-xs text-[#6B7280] transition focus-within:border-[#6D28D9] focus-within:ring-2 focus-within:ring-[#6D28D9]/15">
            <span className="shrink-0">Đến ngày:</span>

            <input
              aria-label="Đến ngày"
              placeholder="dd/mm/yyyy"
              value={toDate}
              onChange={(event) => setToDate(event.target.value)}
              className="h-full w-full min-w-0 bg-transparent text-xs text-[#111827] outline-none placeholder:text-[#9CA3AF]"
            />
          </label>

          <button
            type="button"
            onClick={applyFilters}
            className="inline-flex h-9 shrink-0 items-center justify-center rounded-md bg-[#6D28D9] px-3 text-[11px] font-medium text-white transition-colors outline-none hover:bg-[#5B21B6] focus-visible:ring-2 focus-visible:ring-[#6D28D9]/25"
          >
            Áp dụng lọc
          </button>

          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex h-9 shrink-0 items-center justify-center rounded-md border border-[#E5E7EB] bg-white px-3 text-[11px] font-medium text-[#374151] transition-colors outline-none hover:bg-[#F9FAFB] focus-visible:ring-2 focus-visible:ring-[#6D28D9]/25"
          >
            Xóa lọc
          </button>
        </div>

        {/* Bảng nhật ký */}
        <div className="mt-3 overflow-hidden rounded-lg border border-[#E5E7EB]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="bg-[#F9FAFB] text-[11px] font-medium text-[#6B7280]">
                  <th className="w-[19%] px-3.5 py-2.5">
                    Thời gian
                  </th>

                  <th className="w-[18%] px-3.5 py-2.5">
                    User
                  </th>

                  <th className="px-3.5 py-2.5">
                    Hành động
                  </th>

                  <th className="w-[17%] px-3.5 py-2.5">
                    IP
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E5E7EB]">
                {paginatedLogs.map((entry) => (
                  <tr
                    key={entry.id}
                    tabIndex={0}
                    onClick={() => setDetailEntry(entry)}
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" ||
                        event.key === " "
                      ) {
                        event.preventDefault();
                        setDetailEntry(entry);
                      }
                    }}
                    aria-label={`Xem chi tiết nhật ký ${entry.id}`}
                    className="cursor-pointer bg-white transition-colors outline-none hover:bg-[#FAFAFC] focus-visible:bg-[#FAF5FF]"
                  >
                    <td className="whitespace-nowrap px-3.5 py-3 text-[11px] text-[#4B5563]">
                      {entry.timestamp}
                    </td>

                    <td className="whitespace-nowrap px-3.5 py-3 text-[11px] text-[#6B7280]">
                      {entry.userName}
                    </td>

                    <td className="px-3.5 py-3 text-[11px] text-[#374151]">
                      {entry.action}
                    </td>

                    <td className="whitespace-nowrap px-3.5 py-3 text-[11px] text-[#374151]">
                      {entry.ipAddress}
                    </td>
                  </tr>
                ))}

                {filteredLogs.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-10 text-center text-sm text-[#9CA3AF]"
                    >
                      Không tìm thấy bản ghi nhật ký phù hợp.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Phân trang */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] bg-white px-4 py-3">
            <p className="text-[11px] text-[#6B7280]">
              Hiển thị {startItem}-{endItem} trong{" "}
              {filteredLogs.length} bản ghi
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage(safePage - 1)}
                aria-label="Trang trước"
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#E5E7EB] text-[#6B7280] transition hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={14} />
              </button>

              {Array.from(
                { length: totalPages },
                (_, index) => index + 1,
              ).map((pageNumber) => (
                <button
                  key={pageNumber}
                  type="button"
                  onClick={() => setCurrentPage(pageNumber)}
                  aria-label={`Trang ${pageNumber}`}
                  aria-current={
                    pageNumber === safePage ? "page" : undefined
                  }
                  className={`inline-flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-xs font-medium transition ${
                    pageNumber === safePage
                      ? "bg-[#F3E8FF] text-[#6D28D9]"
                      : "border border-[#E5E7EB] text-[#6B7280] hover:bg-[#F9FAFB]"
                  }`}
                >
                  {pageNumber}
                </button>
              ))}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage(safePage + 1)}
                aria-label="Trang tiếp theo"
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#E5E7EB] text-[#6B7280] transition hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>

        <p className="mt-3 rounded-md bg-[#F3E8FF] px-3 py-2 text-[11px] font-medium leading-relaxed text-[#6D28D9]">
          Chỉ đọc · Không thể chỉnh sửa hoặc xóa bản ghi nhật ký.
        </p>
      </section>

      {/* Modal chi tiết */}
      {detailEntry && (
        <AuditDetailModal
          entry={detailEntry}
          onClose={() => setDetailEntry(null)}
          onExport={() => exportLogLine(detailEntry)}
        />
      )}
    </div>
  );
}

function AuditDetailModal({
  entry,
  onClose,
  onExport,
}: {
  entry: AuditLogEntry;
  onClose: () => void;
  onExport: () => void;
}) {
  return (
    <Modal onClose={onClose} labelledBy="audit-detail-title">
      <h3
        id="audit-detail-title"
        className="text-base font-semibold tracking-tight text-[#111827]"
      >
        Chi tiết nhật ký hệ thống · {entry.id}
      </h3>

      <div className="mt-4">
        <p className="text-[11px] font-semibold text-[#374151]">
          Người thực hiện &amp; IP
        </p>

        <div className="mt-1.5 rounded-md border border-[#E5E7EB] bg-white px-3 py-2.5 text-xs text-[#111827]">
          {entry.userEmail} · IP: {entry.ipAddress} · {entry.timestamp}
        </div>
      </div>

      <div className="mt-3.5">
        <p className="text-[11px] font-semibold text-[#374151]">
          Hành động
        </p>

        <div className="mt-1.5 rounded-md border border-[#E5E7EB] bg-white px-3 py-2.5 text-xs text-[#111827]">
          {entry.actionDetail}
        </div>
      </div>

      <div className="mt-3.5 rounded-md bg-[#111827] px-3.5 py-3 font-mono text-[11px] leading-relaxed text-[#E5E7EB]">
        <p className="font-semibold text-white">
          Dữ liệu thay đổi (Read-only Payload):
        </p>

        <pre className="mt-2 whitespace-pre-wrap break-words font-mono text-[11px]">
          {`Before:\n${formatPayload(entry.beforeData)}\n\nAfter:\n${formatPayload(entry.afterData)}`}
        </pre>
      </div>

      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={onExport}
          className="inline-flex h-9 shrink-0 items-center justify-center rounded-md border border-[#E5E7EB] bg-white px-4 text-xs font-medium text-[#374151] transition-colors outline-none hover:bg-[#F9FAFB] focus-visible:ring-2 focus-visible:ring-[#6D28D9]/25"
        >
          Xuất dòng Log (.CSV)
        </button>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-9 shrink-0 items-center justify-center rounded-md bg-[#6D28D9] px-4 text-xs font-medium text-white transition-colors outline-none hover:bg-[#5B21B6] focus-visible:ring-2 focus-visible:ring-[#6D28D9]/25"
        >
          Đóng
        </button>
      </div>
    </Modal>
  );
}

function Modal({
  children,
  onClose,
  labelledBy,
}: {
  children: ReactNode;
  onClose: () => void;
  labelledBy: string;
}) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className="my-auto w-full max-w-[560px] rounded-xl bg-white p-6 shadow-xl outline-none"
      >
        {children}
      </div>
    </div>
  );
}
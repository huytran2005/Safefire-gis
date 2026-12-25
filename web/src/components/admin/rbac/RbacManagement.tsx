
"use client";

import { useMemo, useState } from "react";
import {
  Check,
  Info,
  RotateCcw,
  Save,
  ShieldCheck,
  X,
} from "lucide-react";

import { Button } from "@/components/common/Button";
import { PageHeader } from "@/components/layout/PageHeader";
import { ContentPanel } from "@/components/layout/ContentPanel";

type RoleKey = "ADMIN" | "LEADER" | "INSPECTOR";
type PermissionAction =
  | "view"
  | "create"
  | "edit"
  | "delete"
  | "approve"
  | "export";

type PermissionState = boolean | null;
type PermissionFlags = Record<PermissionAction, PermissionState>;

type PermissionRow = {
  id: string;
  code: string;
  title: string;
  description: string;
  level: string;
  levelTone: string;
  permissions: PermissionFlags;
};

type RoleConfig = {
  title: string;
  description: string;
  badgeLabel: string;
  accent: string;
  accentSoft: string;
  accentTint: string;
  rows: PermissionRow[];
};

const ACTIONS: { key: PermissionAction; label: string }[] = [
  { key: "view", label: "Xem" },
  { key: "create", label: "Thêm" },
  { key: "edit", label: "Sửa" },
  { key: "delete", label: "Xóa" },
  { key: "approve", label: "Duyệt" },
  { key: "export", label: "Xuất" },
];

function flags(
  view: PermissionState,
  create: PermissionState,
  edit: PermissionState,
  remove: PermissionState,
  approve: PermissionState,
  exportFile: PermissionState
): PermissionFlags {
  return {
    view,
    create,
    edit,
    delete: remove,
    approve,
    export: exportFile,
  };
}

const ROLE_CONFIGS: Record<RoleKey, RoleConfig> = {
  ADMIN: {
    title: "Quản trị viên",
    description: "Quản lý toàn bộ hệ thống và cấu hình phân quyền.",
    badgeLabel: "ADMIN",
    accent: "#6D28D9",
    accentSoft: "#F3E8FF",
    accentTint: "#FAF5FF",
    rows: [
      {
        id: "admin-users",
        code: "UC26",
        title: "Quản lý tài khoản",
        description: "Tạo, cập nhật và quản lý tài khoản người dùng.",
        level: "Quản trị",
        levelTone: "purple",
        permissions: flags(true, true, true, null, null, true),
      },
      {
        id: "admin-rbac",
        code: "UC27",
        title: "Ma trận RBAC",
        description: "Thiết lập quyền truy cập theo vai trò.",
        level: "Quản trị",
        levelTone: "purple",
        permissions: flags(true, null, true, null, null, null),
      },
      {
        id: "admin-dictionary",
        code: "UC28",
        title: "Danh mục dùng chung",
        description: "Quản lý các danh mục dữ liệu của hệ thống.",
        level: "Quản trị",
        levelTone: "purple",
        permissions: flags(true, true, true, true, null, true),
      },
      {
        id: "admin-checklist",
        code: "UC29",
        title: "Cấu hình biểu mẫu",
        description: "Quản lý biểu mẫu và tiêu chí kiểm tra.",
        level: "Quản trị",
        levelTone: "purple",
        permissions: flags(true, true, true, true, null, null),
      },
      {
        id: "admin-gis",
        code: "UC30",
        title: "Hạ tầng GIS PCCC",
        description: "Quản lý dữ liệu hạ tầng chữa cháy trên bản đồ.",
        level: "Quản trị",
        levelTone: "purple",
        permissions: flags(true, true, true, true, null, null),
      },
      {
        id: "admin-audit",
        code: "UC31",
        title: "Audit Log",
        description: "Theo dõi lịch sử hoạt động của hệ thống.",
        level: "Quản trị",
        levelTone: "purple",
        permissions: flags(true, null, null, null, null, true),
      },
      {
        id: "admin-system",
        code: "UC32",
        title: "Sao lưu & Cấu hình",
        description: "Quản lý sao lưu và cấu hình hệ thống.",
        level: "Quản trị",
        levelTone: "purple",
        permissions: flags(true, true, true, null, null, true),
      },
      {
        id: "admin-plan",
        code: "UC07, UC15",
        title: "Kế hoạch kiểm tra",
        description: "Theo dõi và quản lý kế hoạch kiểm tra.",
        level: "Nghiệp vụ",
        levelTone: "blue",
        permissions: flags(true, false, false, false, false, false),
      },
      {
        id: "admin-field",
        code: "UC18–25",
        title: "Hiện trường App",
        description: "Các chức năng nghiệp vụ trên ứng dụng hiện trường.",
        level: "Hiện trường",
        levelTone: "green",
        permissions: flags(false, false, false, false, false, false),
      },
    ],
  },

  LEADER: {
    title: "Lãnh đạo PCCC",
    description: "Giám sát hoạt động và phê duyệt công tác kiểm tra.",
    badgeLabel: "LEADER",
    accent: "#EA580C",
    accentSoft: "#FFEDD5",
    accentTint: "#FFF7ED",
    rows: [
      {
        id: "leader-dashboard",
        code: "UC04",
        title: "Dashboard Tổng quan",
        description: "Theo dõi tình hình hoạt động toàn hệ thống.",
        level: "Giám sát",
        levelTone: "orange",
        permissions: flags(true, null, null, null, null, null),
      },
      {
        id: "leader-gis",
        code: "UC05",
        title: "Bản đồ số GIS",
        description: "Theo dõi dữ liệu cơ sở trên bản đồ.",
        level: "Giám sát",
        levelTone: "orange",
        permissions: flags(true, null, null, null, null, null),
      },
      {
        id: "leader-facility",
        code: "UC06",
        title: "Tra cứu cơ sở PCCC",
        description: "Tra cứu thông tin cơ sở thuộc diện quản lý.",
        level: "Nghiệp vụ",
        levelTone: "blue",
        permissions: flags(true, null, false, false, null, null),
      },
      {
        id: "leader-plan",
        code: "UC07",
        title: "Phê duyệt kế hoạch",
        description: "Xem xét và phê duyệt kế hoạch kiểm tra.",
        level: "Phê duyệt",
        levelTone: "orange",
        permissions: flags(true, null, true, null, true, null),
      },
      {
        id: "leader-report",
        code: "UC08",
        title: "Xem biên bản PDF",
        description: "Xem và xuất biên bản kiểm tra.",
        level: "Báo cáo",
        levelTone: "blue",
        permissions: flags(true, null, null, null, null, true),
      },
      {
        id: "leader-violation",
        code: "UC09",
        title: "Giám sát vi phạm",
        description: "Theo dõi tình trạng xử lý vi phạm.",
        level: "Giám sát",
        levelTone: "orange",
        permissions: flags(true, null, false, false, null, null),
      },
      {
        id: "leader-export",
        code: "UC10–11",
        title: "Báo cáo & Xuất file",
        description: "Xem báo cáo và xuất dữ liệu tổng hợp.",
        level: "Báo cáo",
        levelTone: "blue",
        permissions: flags(true, null, null, null, null, true),
      },
      {
        id: "leader-admin",
        code: "UC26–32",
        title: "Quản trị hệ thống",
        description: "Không được phép sử dụng chức năng quản trị.",
        level: "Quản trị",
        levelTone: "gray",
        permissions: flags(false, false, false, false, null, false),
      },
    ],
  },

  INSPECTOR: {
    title: "Cán bộ kiểm tra",
    description: "Thực hiện kiểm tra cơ sở và cập nhật kết quả thực địa.",
    badgeLabel: "INSPECTOR",
    accent: "#2563EB",
    accentSoft: "#DBEAFE",
    accentTint: "#EFF6FF",
    rows: [
      {
        id: "inspector-gis",
        code: "UC05",
        title: "Bản đồ GIS địa bàn",
        description: "Tra cứu và cập nhật thông tin địa bàn.",
        level: "Nghiệp vụ",
        levelTone: "blue",
        permissions: flags(true, null, true, null, null, null),
      },
      {
        id: "inspector-facility",
        code: "UC12–14",
        title: "Cơ sở, Đánh giá, Thiết bị",
        description: "Quản lý thông tin cơ sở và thiết bị PCCC.",
        level: "Nghiệp vụ",
        levelTone: "blue",
        permissions: flags(true, true, true, true, null, null),
      },
      {
        id: "inspector-plan",
        code: "UC15",
        title: "Lập kế hoạch kiểm tra",
        description: "Tạo và cập nhật kế hoạch kiểm tra.",
        level: "Nghiệp vụ",
        levelTone: "blue",
        permissions: flags(true, true, true, false, false, null),
      },
      {
        id: "inspector-violation",
        code: "UC16–17",
        title: "Quản lý vi phạm",
        description: "Ghi nhận và theo dõi tình trạng vi phạm.",
        level: "Nghiệp vụ",
        levelTone: "blue",
        permissions: flags(true, true, true, null, null, null),
      },
      {
        id: "inspector-field",
        code: "UC18–23",
        title: "Ứng dụng hiện trường",
        description: "Thực hiện kiểm tra và lập biên bản.",
        level: "Hiện trường",
        levelTone: "green",
        permissions: flags(true, true, true, null, null, true),
      },
      {
        id: "inspector-offline",
        code: "UC24–25",
        title: "Đồng bộ Offline",
        description: "Quản lý dữ liệu và đồng bộ khi có kết nối.",
        level: "Hiện trường",
        levelTone: "green",
        permissions: flags(true, true, true, null, null, null),
      },
      {
        id: "inspector-report",
        code: "UC10–11",
        title: "Báo cáo cá nhân/đoàn",
        description: "Xem và xuất báo cáo công việc.",
        level: "Báo cáo",
        levelTone: "blue",
        permissions: flags(true, null, null, null, null, true),
      },
      {
        id: "inspector-approval",
        code: "UC07",
        title: "Phê duyệt kế hoạch",
        description: "Không có quyền phê duyệt kế hoạch.",
        level: "Phê duyệt",
        levelTone: "gray",
        permissions: flags(true, null, false, null, false, null),
      },
    ],
  },
};

const ROLE_ORDER: RoleKey[] = ["ADMIN", "LEADER", "INSPECTOR"];

function cloneRoles(
  source: Record<RoleKey, RoleConfig>
): Record<RoleKey, RoleConfig> {
  return structuredClone(source);
}

function PermissionCell({
  value,
  accent,
  label,
  onChange,
}: {
  value: PermissionState;
  accent: string;
  label: string;
  onChange: () => void;
}) {
  if (value === null) {
    return (
      <span
        className="inline-flex h-7 w-7 items-center justify-center text-sm text-[#9CA3AF]"
        title="Không áp dụng"
      >
        —
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={onChange}
      aria-label={`${label}: ${value ? "Đang bật" : "Đang tắt"}`}
      aria-pressed={value}
      className="inline-flex h-7 w-7 items-center justify-center rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
      style={{
        color: value ? "#FFFFFF" : "#9CA3AF",
        backgroundColor: value ? accent : "#FFFFFF",
        borderColor: value ? accent : "#D1D5DB",
      }}
    >
      {value && <Check size={16} strokeWidth={3} />}
    </button>
  );
}

function getPermissionStats(role: RoleConfig) {
  const values = role.rows.flatMap((row) =>
    Object.values(row.permissions)
  );

  const applicable = values.filter(
    (value): value is boolean => value !== null
  );

  const enabled = applicable.filter(Boolean).length;

  return {
    enabled,
    total: applicable.length,
    percentage:
      applicable.length === 0
        ? 0
        : Math.round((enabled / applicable.length) * 100),
  };
}

export default function RbacManagement() {
  const [activeRole, setActiveRole] = useState<RoleKey>("ADMIN");
  const [draft, setDraft] = useState(() => cloneRoles(ROLE_CONFIGS));
  const [saved, setSaved] = useState(() => cloneRoles(ROLE_CONFIGS));
  const [showConfirm, setShowConfirm] = useState(false);
  const [notice, setNotice] = useState("");

  const role = draft[activeRole];

  const hasChanges = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(saved),
    [draft, saved]
  );

  const stats = getPermissionStats(role);

  function togglePermission(
    rowId: string,
    action: PermissionAction
  ) {
    setDraft((current) => {
      const next = structuredClone(current);
      const row = next[activeRole].rows.find(
        (item) => item.id === rowId
      );

      if (!row) return current;

      const currentValue = row.permissions[action];

      if (currentValue === null) return current;

      row.permissions[action] = !currentValue;
      return next;
    });

    setNotice("");
  }

  function restoreDefault() {
    setDraft(cloneRoles(ROLE_CONFIGS));
    setNotice("Đã khôi phục ma trận quyền mặc định trên giao diện.");
  }

  function cancelChanges() {
    setDraft(cloneRoles(saved));
    setNotice("Đã hủy các thay đổi chưa xác nhận.");
  }

  function confirmSave() {
    setSaved(cloneRoles(draft));
    setShowConfirm(false);
    setNotice(
      "Đã cập nhật bản xem trước trên giao diện. Dữ liệu chưa được lưu vào máy chủ."
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Phân quyền hệ thống"
        subtitle="Thiết lập và quản lý quyền truy cập theo từng vai trò người dùng."
      />

      <ContentPanel className="min-h-0 gap-5">
        <div className="flex flex-col gap-3 border-b border-[#E5E7EB] pb-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#111827]">
                Ma trận RBAC
              </h2>
              <p className="mt-1 text-sm text-[#6B7280]">
                Quyền thao tác được thiết lập theo từng chức năng.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={restoreDefault}
              >
                <RotateCcw size={15} className="mr-2" />
                Khôi phục mặc định
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={cancelChanges}
                disabled={!hasChanges}
              >
                <X size={15} className="mr-2" />
                Hủy thay đổi
              </Button>

              <Button
                type="button"
                size="sm"
                accent="#6D28D9"
                onClick={() => setShowConfirm(true)}
                disabled={!hasChanges}
              >
                <Save size={15} className="mr-2" />
                Lưu thay đổi
              </Button>
            </div>
          </div>

          {notice && (
            <div className="rounded-lg border border-[#DBEAFE] bg-[#EFF6FF] px-4 py-3 text-sm text-[#1D4ED8]">
              {notice}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {ROLE_ORDER.map((key) => {
            const item = draft[key];
            const itemStats = getPermissionStats(item);
            const selected = activeRole === key;

            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveRole(key)}
                className="rounded-xl border p-4 text-left transition-colors"
                style={{
                  borderColor: selected ? item.accent : "#E5E7EB",
                  backgroundColor: selected ? item.accentTint : "#FFFFFF",
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="rounded-md px-2.5 py-1 text-xs font-bold"
                    style={{
                      color: item.accent,
                      backgroundColor: item.accentSoft,
                    }}
                  >
                    {item.badgeLabel}
                  </span>

                  {selected && (
                    <ShieldCheck
                      size={19}
                      style={{ color: item.accent }}
                    />
                  )}
                </div>

                <h3 className="mt-3 font-semibold text-[#111827]">
                  {item.title}
                </h3>

                <p className="mt-1 min-h-10 text-xs leading-relaxed text-[#6B7280]">
                  {item.description}
                </p>

                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="text-[#6B7280]">
                    Quyền đang bật
                  </span>
                  <strong style={{ color: item.accent }}>
                    {itemStats.enabled}/{itemStats.total}
                  </strong>
                </div>

                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#E5E7EB]">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${itemStats.percentage}%`,
                      backgroundColor: item.accent,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-4">
          <div>
            <h3 className="font-semibold text-[#111827]">
              {role.title}
            </h3>
            <p className="mt-1 text-xs text-[#6B7280]">
              {role.description}
            </p>
          </div>

          <div
            className="rounded-lg px-3 py-2 text-sm font-semibold"
            style={{
              color: role.accent,
              backgroundColor: role.accentSoft,
            }}
          >
            {stats.enabled}/{stats.total} quyền đang bật
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[#E5E7EB]">
          <table className="w-full min-w-[850px] border-collapse text-sm">
            <thead>
              <tr className="bg-[#F9FAFB]">
                <th className="w-[34%] border-b border-[#E5E7EB] px-4 py-3 text-left font-semibold text-[#374151]">
                  Chức năng
                </th>

                {ACTIONS.map((action) => (
                  <th
                    key={action.key}
                    className="border-b border-[#E5E7EB] px-3 py-3 text-center font-semibold text-[#374151]"
                  >
                    {action.label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {role.rows.map((row) => (
                <tr
                  key={row.id}
                  className="transition-colors hover:bg-[#FAFAFA]"
                >
                  <td className="border-b border-[#E5E7EB] px-4 py-3">
                    <div className="flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="rounded px-1.5 py-0.5 text-[10px] font-bold"
                          style={{
                            color: role.accent,
                            backgroundColor: role.accentSoft,
                          }}
                        >
                          {row.code}
                        </span>

                        <span className="font-semibold text-[#111827]">
                          {row.title}
                        </span>
                      </div>

                      <p className="text-xs leading-relaxed text-[#6B7280]">
                        {row.description}
                      </p>

                      <span
                        className={`mt-1 w-fit rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          row.levelTone === "orange"
                            ? "bg-orange-50 text-orange-700"
                            : row.levelTone === "green"
                              ? "bg-green-50 text-green-700"
                              : row.levelTone === "gray"
                                ? "bg-gray-100 text-gray-600"
                                : row.levelTone === "purple"
                                  ? "bg-purple-50 text-purple-700"
                                  : "bg-blue-50 text-blue-700"
                        }`}
                      >
                        {row.level}
                      </span>
                    </div>
                  </td>

                  {ACTIONS.map((action) => (
                    <td
                      key={action.key}
                      className="border-b border-[#E5E7EB] px-3 py-3 text-center"
                    >
                      <PermissionCell
                        value={row.permissions[action.key]}
                        accent={role.accent}
                        label={`${row.title} - ${action.label}`}
                        onChange={() =>
                          togglePermission(row.id, action.key)
                        }
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#6B7280]">
          <span className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded border border-[#6D28D9] bg-[#6D28D9] text-white">
              <Check size={12} />
            </span>
            Được cấp quyền
          </span>

          <span className="flex items-center gap-2">
            <span className="h-5 w-5 rounded border border-[#D1D5DB] bg-white" />
            Chưa cấp quyền
          </span>

          <span className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center text-[#9CA3AF]">
              —
            </span>
            Không áp dụng
          </span>
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-3 text-xs leading-relaxed text-[#6B7280]">
          <Info size={16} className="mt-0.5 shrink-0 text-[#6D28D9]" />
          <p>
            Đây là giao diện thiết lập quyền ở chế độ xem trước. Các thay đổi
            hiện chỉ được giữ trong trạng thái giao diện, chưa cập nhật vào
            cơ sở dữ liệu và chưa ghi nhận vào Audit Log.
          </p>
        </div>
      </ContentPanel>

      {showConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowConfirm(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="rbac-confirm-title"
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-50 text-[#6D28D9]">
                <ShieldCheck size={21} />
              </div>

              <div>
                <h3
                  id="rbac-confirm-title"
                  className="font-bold text-[#111827]"
                >
                  Xác nhận thay đổi phân quyền
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">
                  Bạn có chắc chắn muốn cập nhật bản xem trước ma trận quyền
                  của các vai trò không?
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowConfirm(false)}
              >
                Hủy
              </Button>

              <Button
                type="button"
                accent="#6D28D9"
                onClick={confirmSave}
              >
                Xác nhận
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

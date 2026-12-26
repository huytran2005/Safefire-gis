
"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { CheckCircle2, TriangleAlert } from "lucide-react";

export interface BackupItem {
  id: string;
  fileName: string;
  restoreFileName: string;
  createdAt: string;
  size: string;
  status: string;
}

export interface SystemConfig {
  systemName: string;
  sessionTimeoutMinutes: string;
  auditRetentionDays: string;
  backupFrequency: string;
  backupTime: string;
  backupRetentionDays: string;
}

const INITIAL_BACKUPS: BackupItem[] = [
  {
    id: "backup-20250519",
    fileName: "pccc_2025-05-19_1730.bak",
    restoreFileName: "pccc_backup_20250519_1730.sql.gz",
    createdAt: "19/05/2025 17:30",
    size: "248 MB",
    status: "Hoàn tất",
  },
  {
    id: "backup-20250518",
    fileName: "pccc_2025-05-18_0200.bak",
    restoreFileName: "pccc_backup_20250518_0200.sql.gz",
    createdAt: "18/05/2025 02:00",
    size: "246 MB",
    status: "Hoàn tất",
  },
  {
    id: "backup-20250517",
    fileName: "pccc_2025-05-17_0200.bak",
    restoreFileName: "pccc_backup_20250517_0200.sql.gz",
    createdAt: "17/05/2025 02:00",
    size: "245 MB",
    status: "Hoàn tất",
  },
];

const INITIAL_CONFIG: SystemConfig = {
  systemName: "Hệ thống quản lý PCCC",
  sessionTimeoutMinutes: "30",
  auditRetentionDays: "90",
  backupFrequency: "Hằng ngày",
  backupTime: "02:00",
  backupRetentionDays: "30",
};

const PENDING_BACKUP_FILE = "pccc_backup_20260701_manual.sql.gz";
const PENDING_BACKUP_SIZE = "184 MB";

const INPUT_CLASS =
  "h-9 w-full rounded-md border border-[#E5E7EB] bg-white px-3 text-xs text-[#111827] outline-none transition placeholder:text-[#9CA3AF] focus:border-[#6D28D9] focus:ring-2 focus:ring-[#6D28D9]/15";

const PRIMARY_BUTTON_CLASS =
  "inline-flex h-8 shrink-0 items-center justify-center rounded-md bg-[#6D28D9] px-3 text-[11px] font-medium text-white transition-colors outline-none hover:bg-[#5B21B6] focus-visible:ring-2 focus-visible:ring-[#6D28D9]/25 disabled:cursor-not-allowed disabled:opacity-50";

interface BackupSettingsTabProps {
  initialConfig?: SystemConfig;
  initialBackups?: BackupItem[];
}

export default function BackupSettingsTab({
  initialConfig = INITIAL_CONFIG,
  initialBackups = INITIAL_BACKUPS,
}: BackupSettingsTabProps = {}) {
  const [config, setConfig] = useState<SystemConfig>(() => ({
    ...initialConfig,
  }));

  const [backups, setBackups] = useState<BackupItem[]>(() => [
    ...initialBackups,
  ]);

  const [configNotice, setConfigNotice] = useState("");
  const [backupNotice, setBackupNotice] = useState("");
  const [backupLoading, setBackupLoading] = useState(false);

  const [restoreTarget, setRestoreTarget] = useState<BackupItem | null>(null);
  const [restorePassword, setRestorePassword] = useState("");
  const [restoreError, setRestoreError] = useState("");

  const backupTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (backupTimerRef.current !== null) {
        window.clearTimeout(backupTimerRef.current);
      }
    };
  }, []);

  function updateConfigField<K extends keyof SystemConfig>(
    field: K,
    value: SystemConfig[K],
  ) {
    setConfig((current) => ({
      ...current,
      [field]: value,
    }));

    setConfigNotice("");
  }

  function handleSaveConfig() {
    setConfigNotice("Đã lưu cấu hình hệ thống.");
  }

  function handleStartBackup() {
    setBackupNotice("");
    setBackupLoading(true);

    if (backupTimerRef.current !== null) {
      window.clearTimeout(backupTimerRef.current);
    }

    backupTimerRef.current = window.setTimeout(() => {
      backupTimerRef.current = null;

      setBackups((current) => [
        {
          id: `backup-${Date.now()}`,
          fileName: PENDING_BACKUP_FILE,
          restoreFileName: PENDING_BACKUP_FILE,
          createdAt: "01/07/2026 09:00",
          size: PENDING_BACKUP_SIZE,
          status: "Hoàn tất",
        },
        ...current,
      ]);

      setBackupLoading(false);
      setBackupNotice(`Đã tạo bản sao lưu mới: ${PENDING_BACKUP_FILE}.`);
    }, 1800);
  }

  function openRestoreModal(backup: BackupItem) {
    setRestoreTarget(backup);
    setRestorePassword("");
    setRestoreError("");
  }

  function handleConfirmRestore() {
    if (!restoreTarget) return;

    if (!restorePassword.trim()) {
      setRestoreError("Chưa nhập mật khẩu xác nhận khôi phục");
      return;
    }

    const file = restoreTarget.restoreFileName;

    setRestoreTarget(null);
    setRestorePassword("");
    setRestoreError("");

    setBackupNotice(`Đã xác nhận khôi phục bản sao lưu ${file}.`);
  }

  return (
    <div className="text-[#111827]">
      <section>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold tracking-tight">
              Tham số hệ thống
            </h3>

            <p className="mt-1 text-[11px] leading-relaxed text-[#6B7280]">
              Quản lý cấu hình nền và các bản sao lưu dữ liệu.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveConfig}
            className={PRIMARY_BUTTON_CLASS}
          >
            Lưu cấu hình
          </button>
        </div>

        {configNotice && (
          <div
            role="status"
            className="mt-3 flex items-center gap-2 rounded-md border border-[#D1FAE5] bg-[#ECFDF5] px-3 py-2 text-[11px] font-medium text-[#047857]"
          >
            <CheckCircle2 size={14} />
            {configNotice}
          </div>
        )}

        <div className="mt-3 rounded-lg border border-[#E5E7EB] p-4">
          <h4 className="text-[13px] font-semibold">Cấu hình chung</h4>

          <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            <ConfigField label="Tên hệ thống" htmlFor="systemName">
              <input
                id="systemName"
                value={config.systemName}
                onChange={(event) =>
                  updateConfigField("systemName", event.target.value)
                }
                className={INPUT_CLASS}
              />
            </ConfigField>

            <ConfigField
              label="Thời gian hết phiên (phút)"
              htmlFor="sessionTimeoutMinutes"
            >
              <input
                id="sessionTimeoutMinutes"
                type="number"
                min={1}
                value={config.sessionTimeoutMinutes}
                onChange={(event) =>
                  updateConfigField(
                    "sessionTimeoutMinutes",
                    event.target.value,
                  )
                }
                className={INPUT_CLASS}
              />
            </ConfigField>

            <ConfigField
              label="Số ngày lưu nhật ký"
              htmlFor="auditRetentionDays"
            >
              <input
                id="auditRetentionDays"
                type="number"
                min={1}
                value={config.auditRetentionDays}
                onChange={(event) =>
                  updateConfigField("auditRetentionDays", event.target.value)
                }
                className={INPUT_CLASS}
              />
            </ConfigField>

            <ConfigField
              label="Tần suất sao lưu tự động"
              htmlFor="backupFrequency"
            >
              <select
                id="backupFrequency"
                value={config.backupFrequency}
                onChange={(event) =>
                  updateConfigField("backupFrequency", event.target.value)
                }
                className={INPUT_CLASS}
              >
                <option value="Hằng ngày">Hằng ngày</option>
                <option value="Hằng tuần">Hằng tuần</option>
                <option value="Hằng tháng">Hằng tháng</option>
              </select>
            </ConfigField>

            <ConfigField label="Giờ sao lưu (GMT+7)" htmlFor="backupTime">
              <input
                id="backupTime"
                value={config.backupTime}
                onChange={(event) =>
                  updateConfigField("backupTime", event.target.value)
                }
                placeholder="02:00"
                className={INPUT_CLASS}
              />
            </ConfigField>

            <ConfigField
              label="Số ngày lưu bản sao"
              htmlFor="backupRetentionDays"
            >
              <input
                id="backupRetentionDays"
                type="number"
                min={1}
                value={config.backupRetentionDays}
                onChange={(event) =>
                  updateConfigField("backupRetentionDays", event.target.value)
                }
                className={INPUT_CLASS}
              />
            </ConfigField>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold tracking-tight">
              Bản sao lưu
            </h3>

            <p className="mt-1 text-[11px] leading-relaxed text-[#6B7280]">
              Bản sao lưu gần nhất: 19/05/2025 lúc 17:30.
            </p>
          </div>

          <button
            type="button"
            onClick={handleStartBackup}
            disabled={backupLoading}
            className={PRIMARY_BUTTON_CLASS}
          >
            {backupLoading ? "Đang sao lưu..." : "Sao lưu ngay"}
          </button>
        </div>

        {backupNotice && (
          <div
            role="status"
            className="mt-3 flex items-center gap-2 rounded-md border border-[#D1FAE5] bg-[#ECFDF5] px-3 py-2 text-[11px] font-medium text-[#047857]"
          >
            <CheckCircle2 size={14} />
            {backupNotice}
          </div>
        )}

        <div className="mt-3 overflow-hidden rounded-lg border border-[#E5E7EB]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="bg-[#F9FAFB] text-[11px] font-medium text-[#6B7280]">
                  <th className="px-3.5 py-2.5">Tệp sao lưu</th>
                  <th className="px-3.5 py-2.5">Thời gian tạo</th>
                  <th className="px-3.5 py-2.5">Dung lượng</th>
                  <th className="px-3.5 py-2.5">Trạng thái</th>
                  <th className="px-3.5 py-2.5">Thao tác</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E5E7EB]">
                {backups.map((backup) => (
                  <tr
                    key={backup.id}
                    className="bg-white transition-colors hover:bg-[#FAFAFC]"
                  >
                    <td className="whitespace-nowrap px-3.5 py-3 text-[11px] text-[#374151]">
                      {backup.fileName}
                    </td>

                    <td className="whitespace-nowrap px-3.5 py-3 text-[11px] text-[#4B5563]">
                      {backup.createdAt}
                    </td>

                    <td className="whitespace-nowrap px-3.5 py-3 text-[11px] text-[#374151]">
                      {backup.size}
                    </td>

                    <td className="whitespace-nowrap px-3.5 py-3">
                      <span className="inline-flex rounded-md bg-[#D1FAE5] px-2 py-0.5 text-[10px] font-semibold text-[#047857]">
                        {backup.status}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-3.5 py-3">
                      <button
                        type="button"
                        onClick={() => openRestoreModal(backup)}
                        className="rounded-sm text-[11px] font-medium text-[#6D28D9] transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9]/25"
                      >
                        Khôi phục
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <p className="mt-3 rounded-md bg-[#F3E8FF] px-3 py-2 text-[11px] font-medium leading-relaxed text-[#6D28D9]">
          Khôi phục sẽ thay thế dữ liệu hiện tại bằng dữ liệu tại thời điểm của
          bản sao đã chọn.
        </p>
      </section>

      {backupLoading && <BackupLoadingModal />}

      {restoreTarget && (
        <RestoreConfirmModal
          backup={restoreTarget}
          password={restorePassword}
          error={restoreError}
          onPasswordChange={(value) => {
            setRestorePassword(value);
            if (restoreError) setRestoreError("");
          }}
          onClose={() => setRestoreTarget(null)}
          onConfirm={handleConfirmRestore}
        />
      )}
    </div>
  );
}

function ConfigField({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="mb-1.5 block text-[11px] font-medium text-[#374151]"
      >
        {label}
      </label>

      {children}
    </div>
  );
}

function BackupLoadingModal() {
  const progress = 68;

  return (
    <Modal labelledBy="backup-loading-title" dismissible={false}>
      <div className="text-center">
        <h3
          id="backup-loading-title"
          className="text-base font-semibold tracking-tight text-[#111827]"
        >
          Đang sao lưu dữ liệu hệ thống ({progress}%)
        </h3>

        <p className="mx-auto mt-2 max-w-[430px] text-xs leading-relaxed text-[#6B7280]">
          Đang đóng gói cơ sở dữ liệu cơ sở PCCC, biên bản kiểm tra và tệp đính
          kèm hiện trường...
        </p>

        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#EDE9FE]">
          <div
            className="h-full rounded-full bg-[#6D28D9]"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="mt-3 text-[11px] font-medium text-[#111827]">
          Tên file dự kiến: {PENDING_BACKUP_FILE} · {PENDING_BACKUP_SIZE}
        </p>

        <div className="mt-3 flex justify-end">
          <button
            type="button"
            disabled
            className="inline-flex h-9 items-center justify-center rounded-md bg-[#EDE9FE] px-4 text-[11px] font-semibold text-[#6D28D9]"
          >
            Đang nén dữ liệu...
          </button>
        </div>
      </div>
    </Modal>
  );
}

function RestoreConfirmModal({
  backup,
  password,
  error,
  onPasswordChange,
  onClose,
  onConfirm,
}: {
  backup: BackupItem;
  password: string;
  error: string;
  onPasswordChange: (value: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal onClose={onClose} labelledBy="restore-confirm-title">
      <h3
        id="restore-confirm-title"
        className="text-base font-semibold tracking-tight text-[#111827]"
      >
        Xác nhận khôi phục bản sao lưu
      </h3>

      <div className="mt-3.5 rounded-lg border border-[#F87171] bg-[#FEF2F2] p-3.5">
        <div className="flex items-start gap-2 text-xs font-semibold text-[#DC2626]">
          <TriangleAlert size={15} className="mt-0.5 shrink-0" />

          <span>
            Cảnh báo: Dữ liệu phát sinh sau {backup.createdAt} sẽ bị ghi đè
          </span>
        </div>

        <p className="mt-1.5 text-[11px] leading-relaxed text-[#991B1B]">
          Khôi phục từ tệp: {backup.restoreFileName}. Vui lòng nhập mật khẩu
          Quản trị viên để xác nhận.
        </p>
      </div>

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          onConfirm();
        }}
        className="mt-3.5"
      >
        <label
          htmlFor="restorePassword"
          className="mb-1.5 block text-[11px] font-semibold text-[#374151]"
        >
          Mật khẩu Admin xác nhận
          <span className="ml-1 text-[#DC2626]">*</span>
        </label>

        <input
          id="restorePassword"
          type="password"
          autoFocus
          value={password}
          onChange={(event) => onPasswordChange(event.target.value)}
          aria-required="true"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "restore-password-error" : undefined}
          className={`h-9 w-full rounded-md border px-3 text-xs text-[#111827] outline-none transition focus:ring-2 ${
            error
              ? "border-[#EF4444] bg-[#FEF2F2] focus:border-[#EF4444] focus:ring-[#EF4444]/10"
              : "border-[#E5E7EB] bg-white focus:border-[#6D28D9] focus:ring-[#6D28D9]/15"
          }`}
        />

        {error && (
          <p
            id="restore-password-error"
            className="mt-1 text-[11px] text-[#DC2626]"
          >
            {error}
          </p>
        )}

        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 shrink-0 items-center justify-center rounded-md border border-[#E5E7EB] bg-white px-4 text-xs font-medium text-[#374151] transition-colors outline-none hover:bg-[#F9FAFB] focus-visible:ring-2 focus-visible:ring-[#6D28D9]/25"
          >
            Hủy bỏ
          </button>

          <button
            type="submit"
            className="inline-flex h-9 shrink-0 items-center justify-center rounded-md bg-[#DC2626] px-4 text-xs font-medium text-white transition-colors outline-none hover:bg-[#B91C1C] focus-visible:ring-2 focus-visible:ring-[#DC2626]/25"
          >
            Xác nhận khôi phục
          </button>
        </div>
      </form>
    </Modal>
  );
}

function Modal({
  children,
  onClose,
  labelledBy,
  dismissible = true,
}: {
  children: ReactNode;
  onClose?: () => void;
  labelledBy: string;
  dismissible?: boolean;
}) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (dismissible && event.key === "Escape") {
        onClose?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [dismissible, onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/40 p-4"
      onMouseDown={(event) => {
        if (dismissible && event.target === event.currentTarget) {
          onClose?.();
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

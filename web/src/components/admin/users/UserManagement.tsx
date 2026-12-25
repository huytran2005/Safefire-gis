"use client";

import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import {
  Plus, Pencil, Lock, Unlock, Users, UserCheck, UserX,
  ChevronLeft, ChevronRight, X, Check, AlertCircle,
  LoaderCircle, KeyRound, Copy,
} from "lucide-react";

type UserRole = "ADMIN" | "LEADER" | "INSPECTOR";
type UserStatus = "ACTIVE" | "LOCKED";

interface User {
  id: number;
  staffCode: string;
  fullName: string;
  username: string;
  email: string;
  phone?: string;
  unit: string;
  role: UserRole;
  status: UserStatus;
  lastLogin: string;
}

type FormValues = Pick<
  User,
  "fullName" | "username" | "email" | "unit" | "role"
>;

type Dialog =
  | { type: "create" }
  | { type: "edit"; userId: number }
  | { type: "lock"; userId: number }
  | { type: "reset"; userId: number }
  | null;

type Notice =
  | { type: "success" | "error"; title: string; message: string }
  | null;

const INITIAL_USERS: User[] = [
  { id: 1, staffCode: "NV-PCCC-001", fullName: "Nguyễn Minh Anh", username: "nma", email: "minh.anh@example.com", phone: "0901234567", unit: "Phòng Quản trị", role: "ADMIN", status: "ACTIVE", lastLogin: "20/05/2025 08:42" },
  { id: 2, staffCode: "NV-PCCC-002", fullName: "Trần Hoàng Nam", username: "thnam", email: "hoang.nam@example.com", phone: "0912345678", unit: "Đội PCCC Quận 1", role: "LEADER", status: "ACTIVE", lastLogin: "20/05/2025 08:15" },
  { id: 3, staffCode: "NV-PCCC-003", fullName: "Lê Thu Hà", username: "ltha", email: "thu.ha@example.com", phone: "0923456789", unit: "Đội PCCC Quận 3", role: "INSPECTOR", status: "ACTIVE", lastLogin: "19/05/2025 16:38" },
  { id: 4, staffCode: "NV-PCCC-004", fullName: "Phạm Quốc Huy", username: "pqhuy", email: "quoc.huy@example.com", phone: "0934567890", unit: "Đội PCCC Quận 5", role: "INSPECTOR", status: "LOCKED", lastLogin: "16/05/2025 10:14" },
  { id: 5, staffCode: "NV-PCCC-005", fullName: "Vũ Thanh Linh", username: "vtlinh", email: "thanh.linh@example.com", phone: "0945678901", unit: "Đội PCCC Quận 7", role: "INSPECTOR", status: "ACTIVE", lastLogin: "19/05/2025 09:20" },
  { id: 6, staffCode: "NV-PCCC-006", fullName: "Đỗ Anh Tuấn", username: "datuan", email: "anh.tuan@example.com", phone: "0956789012", unit: "Đội PCCC TP. Thủ Đức", role: "LEADER", status: "ACTIVE", lastLogin: "19/05/2025 13:25" },
];

const EMPTY_FORM: FormValues = {
  fullName: "",
  username: "",
  email: "",
  unit: "",
  role: "INSPECTOR",
};

const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Quản trị viên",
  LEADER: "Lãnh đạo",
  INSPECTOR: "Cán bộ kiểm tra",
};

const ROLE_COLORS: Record<UserRole, { accent: string; soft: string }> = {
  ADMIN: { accent: "#6D28D9", soft: "#F3E8FF" },
  LEADER: { accent: "#2563EB", soft: "#DBEAFE" },
  INSPECTOR: { accent: "#0891B2", soft: "#CFFAFE" },
};

const PAGE_SIZE = 6;

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [keyword, setKeyword] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [form, setForm] = useState<FormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [notice, setNotice] = useState<Notice>(null);
  const [loading, setLoading] = useState(false);
  const [generatedPassword, setGeneratedPassword] = useState("");
  const [lockReason, setLockReason] = useState("");
  const [lockReasonError, setLockReasonError] = useState("");
  const [resultUser, setResultUser] = useState<User | null>(null);
  const [showResult, setShowResult] = useState(false);

  const filteredUsers = useMemo(() => users.filter((user) => {
    const q = keyword.trim().toLowerCase();
    const matchesKeyword =
      !q ||
      user.fullName.toLowerCase().includes(q) ||
      user.username.toLowerCase().includes(q) ||
      user.email.toLowerCase().includes(q);
    return matchesKeyword &&
      (roleFilter === "ALL" || user.role === roleFilter) &&
      (statusFilter === "ALL" || user.status === statusFilter);
  }), [users, keyword, roleFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageUsers = filteredUsers.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const activeCount = users.filter((u) => u.status === "ACTIVE").length;
  const lockedCount = users.filter((u) => u.status === "LOCKED").length;

  const closeDialog = () => {
    if (loading) return;
    setDialog(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setNotice(null);
    setShowResult(false);
    setGeneratedPassword("");
    setLockReason("");
    setLockReasonError("");
    setResultUser(null);
  };

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setNotice(null);
    setShowResult(false);
    setResultUser(null);
    setDialog({ type: "create" });
  };

  const openEdit = (user: User) => {
    setForm({
      fullName: user.fullName,
      username: user.username,
      email: user.email,
      unit: user.unit,
      role: user.role,
    });
    setErrors({});
    setNotice(null);
    setShowResult(false);
    setResultUser(null);
    setDialog({ type: "edit", userId: user.id });
  };

  const validate = () => {
    const next: Partial<Record<keyof FormValues, string>> = {};
    if (!form.fullName.trim()) next.fullName = "Vui lòng nhập họ và tên.";
    else if (form.fullName.trim().length < 2) next.fullName = "Họ và tên phải có ít nhất 2 ký tự.";

    if (!form.email.trim()) next.email = "Vui lòng nhập email.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = "Email không đúng định dạng.";

    if (!form.unit.trim()) next.unit = "Vui lòng nhập đơn vị / địa bàn phụ trách.";

    if (!form.username.trim()) next.username = "Vui lòng nhập tên đăng nhập.";
    else if (!/^[a-zA-Z0-9._-]{3,30}$/.test(form.username.trim())) next.username = "Tên đăng nhập gồm 3–30 ký tự, không dấu và không có khoảng trắng.";

    const currentId = dialog?.type === "edit" ? dialog.userId : null;
    if (users.some((u) => u.id !== currentId && u.username.toLowerCase() === form.username.trim().toLowerCase())) {
      next.username = "Tên đăng nhập đã tồn tại.";
    }
    if (users.some((u) => u.id !== currentId && u.email.toLowerCase() === form.email.trim().toLowerCase())) {
      next.email = "Email đã được sử dụng.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submitForm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice(null);
    if (!validate()) return;

    setLoading(true);
    window.setTimeout(() => {
      const isEdit = dialog?.type === "edit";

      // Mô phỏng phản hồi thất bại để giao diện có đủ trạng thái xử lý lỗi.
      // Thao tác thất bại khi email chứa chuỗi "error".
      if (form.email.toLowerCase().includes("error")) {
        setLoading(false);
        setNotice({
          type: "error",
          title: isEdit ? "Cập nhật tài khoản thất bại" : "Tạo tài khoản thất bại",
          message: "Hệ thống chưa thể hoàn tất thao tác. Vui lòng kiểm tra lại thông tin và thử lại.",
        });
        return;
      }

      if (isEdit && dialog?.type === "edit") {
        setUsers((current) => current.map((u) =>
          u.id === dialog.userId
            ? { ...u, ...form, fullName: form.fullName.trim(), username: form.username.trim(), email: form.email.trim(), unit: form.unit.trim() }
            : u
        ));
        setNotice({ type: "success", title: "Cập nhật tài khoản thành công", message: "Thông tin tài khoản đã được cập nhật." });
      } else {
        const newId = Math.max(0, ...users.map((u) => u.id)) + 1;
        const newUser: User = {
          id: newId,
          staffCode: `NV-PCCC-${String(newId).padStart(3, "0")}`,
          ...form,
          fullName: form.fullName.trim(),
          username: form.username.trim(),
          email: form.email.trim(),
          unit: form.unit.trim(),
          status: "ACTIVE",
          lastLogin: "Chưa đăng nhập",
        };
        setUsers((current) => [...current, newUser]);
        setResultUser(newUser);
        setNotice({ type: "success", title: "Tạo tài khoản thành công", message: "Tài khoản mới đã được thêm vào danh sách." });
      }
      setLoading(false);
      setShowResult(true);
      setKeyword("");
      setRoleFilter("ALL");
      setStatusFilter("ALL");
      setPage(1);
    }, 900);
  };

  const toggleStatus = (userId: number) => {
    const target = users.find((u) => u.id === userId);
    if (!target) return;
    if (target.status === "ACTIVE") {
      setLockReason("");
      setLockReasonError("");
      setDialog({ type: "lock", userId });
    } else {
      setUsers((current) => current.map((u) => u.id === userId ? { ...u, status: "ACTIVE" } : u));
      setNotice({ type: "success", title: "Mở khóa tài khoản thành công", message: `Tài khoản ${target.fullName} đã được kích hoạt.` });
    }
  };

  const confirmLock = () => {
    if (dialog?.type !== "lock") return;
    if (!lockReason.trim()) {
      setLockReasonError("Vui lòng nhập lý do khóa tài khoản.");
      return;
    }
    const target = users.find((u) => u.id === dialog.userId);
    if (!target) return;
    setLoading(true);
    window.setTimeout(() => {
      setUsers((current) => current.map((u) => u.id === dialog.userId ? { ...u, status: "LOCKED" } : u));
      setLoading(false);
      setDialog(null);
      setNotice({ type: "success", title: "Khóa tài khoản thành công", message: `Tài khoản ${target.fullName} đã được khóa. Lý do: ${lockReason.trim()}` });
    }, 650);
  };

  const resetPassword = () => {
    if (dialog?.type !== "reset") return;
    setLoading(true);
    window.setTimeout(() => {
      setGeneratedPassword("PCCC@" + Math.random().toString(36).slice(2, 8).toUpperCase());
      setLoading(false);
      setShowResult(true);
    }, 700);
  };

  const activeDialogUser = dialog && "userId" in dialog
    ? users.find((u) => u.id === dialog.userId)
    : undefined;

  return (
    <div className="flex flex-col gap-5 text-[#111827]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Danh sách người dùng</h2>
          <p className="mt-1 text-sm text-[#6B7280]">Quản lý tài khoản, vai trò và quyền truy cập hệ thống.</p>
        </div>
        <button type="button" onClick={openCreate} className="inline-flex h-10 items-center rounded-lg bg-[#6D28D9] px-4 text-sm font-semibold text-white hover:bg-[#5B21B6]">
          <Plus size={17} className="mr-2" /> Tạo tài khoản
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard title="Tổng tài khoản" value={users.length} icon={<Users size={20} />} color="#6D28D9" background="#F3E8FF" />
        <StatCard title="Đang hoạt động" value={activeCount} icon={<UserCheck size={20} />} color="#059669" background="#D1FAE5" />
        <StatCard title="Đã khóa" value={lockedCount} icon={<UserX size={20} />} color="#DC2626" background="#FEE2E2" />
      </div>

      {notice && !dialog && (
        <div className={`flex items-start gap-3 rounded-lg border p-3 ${notice.type === "success" ? "border-[#A7F3D0] bg-[#ECFDF5]" : "border-[#FECACA] bg-[#FEF2F2]"}`}>
          {notice.type === "success" ? <Check className="mt-0.5 text-[#059669]" size={18} /> : <AlertCircle className="mt-0.5 text-[#DC2626]" size={18} />}
          <div className="flex-1">
            <p className={`text-sm font-semibold ${notice.type === "success" ? "text-[#047857]" : "text-[#B91C1C]"}`}>{notice.title}</p>
            <p className="mt-1 text-sm text-[#4B5563]">{notice.message}</p>
          </div>
          <button type="button" onClick={() => setNotice(null)} aria-label="Đóng thông báo"><X size={17} className="text-[#6B7280]" /></button>
        </div>
      )}

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <input value={keyword} onChange={(e) => { setKeyword(e.target.value); setPage(1); }} placeholder="Tìm tên, tên đăng nhập hoặc email..." className="h-10 min-w-0 flex-1 rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm outline-none focus:border-[#6D28D9]" />
        <select value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }} className="h-10 rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm outline-none focus:border-[#6D28D9]" aria-label="Lọc theo vai trò">
          <option value="ALL">Tất cả vai trò</option>
          <option value="ADMIN">Quản trị viên</option>
          <option value="LEADER">Lãnh đạo</option>
          <option value="INSPECTOR">Cán bộ kiểm tra</option>
        </select>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="h-10 rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm outline-none focus:border-[#6D28D9]" aria-label="Lọc theo trạng thái">
          <option value="ALL">Tất cả trạng thái</option>
          <option value="ACTIVE">Hoạt động</option>
          <option value="LOCKED">Đã khóa</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-left">
            <thead><tr className="bg-[#F9FAFB] text-xs font-semibold text-[#6B7280]">
              <th className="px-4 py-3">HỌ VÀ TÊN</th><th className="px-4 py-3">TÊN ĐĂNG NHẬP</th><th className="px-4 py-3">VAI TRÒ</th><th className="px-4 py-3">EMAIL</th><th className="px-4 py-3">TRẠNG THÁI</th><th className="px-4 py-3">ĐĂNG NHẬP GẦN NHẤT</th><th className="px-4 py-3 text-center">THAO TÁC</th>
            </tr></thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {pageUsers.map((user) => <tr key={user.id} className="hover:bg-[#FAFAFC]">
                <td className="px-4 py-3 text-sm font-medium">{user.fullName}</td>
                <td className="px-4 py-3 text-sm text-[#4B5563]">{user.username}</td>
                <td className="px-4 py-3"><span className="rounded-full px-2.5 py-1 text-xs font-medium" style={{ color: ROLE_COLORS[user.role].accent, backgroundColor: ROLE_COLORS[user.role].soft }}>{ROLE_LABELS[user.role]}</span></td>
                <td className="px-4 py-3 text-sm text-[#4B5563]">{user.email}</td>
                <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${user.status === "ACTIVE" ? "bg-[#D1FAE5] text-[#047857]" : "bg-[#FEE2E2] text-[#B91C1C]"}`}>{user.status === "ACTIVE" ? "Hoạt động" : "Đã khóa"}</span></td>
                <td className="px-4 py-3 text-xs text-[#6B7280]">{user.lastLogin}</td>
                <td className="px-4 py-3"><div className="flex items-center justify-center gap-1">
                  <button type="button" title="Chỉnh sửa tài khoản" onClick={() => openEdit(user)} className="rounded-md p-2 text-[#6D28D9] hover:bg-[#F3E8FF]"><Pencil size={16} /></button>
                  <button type="button" title="Cấp lại mật khẩu" onClick={() => { setDialog({ type: "reset", userId: user.id }); setShowResult(false); setGeneratedPassword(""); }} className="rounded-md p-2 text-[#2563EB] hover:bg-[#DBEAFE]"><KeyRound size={16} /></button>
                  <button type="button" title={user.status === "ACTIVE" ? "Khóa tài khoản" : "Mở khóa tài khoản"} onClick={() => toggleStatus(user.id)} className={`rounded-md p-2 ${user.status === "ACTIVE" ? "text-[#DC2626] hover:bg-[#FEE2E2]" : "text-[#059669] hover:bg-[#D1FAE5]"}`}>{user.status === "ACTIVE" ? <Lock size={16} /> : <Unlock size={16} />}</button>
                </div></td>
              </tr>)}
              {pageUsers.length === 0 && <tr><td colSpan={7} className="px-4 py-10 text-center text-sm text-[#9CA3AF]">Không tìm thấy tài khoản phù hợp.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] px-4 py-3">
          <p className="text-xs text-[#6B7280]">Hiển thị {filteredUsers.length ? (safePage - 1) * PAGE_SIZE + 1 : 0}–{Math.min(safePage * PAGE_SIZE, filteredUsers.length)} / {filteredUsers.length} kết quả</p>
          <div className="flex items-center gap-2">
            <button type="button" disabled={safePage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="rounded-md border border-[#E5E7EB] p-1.5 disabled:opacity-40"><ChevronLeft size={16} /></button>
            <span className="text-xs text-[#4B5563]">{safePage} / {totalPages}</span>
            <button type="button" disabled={safePage >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="rounded-md border border-[#E5E7EB] p-1.5 disabled:opacity-40"><ChevronRight size={16} /></button>
          </div>
        </div>
      </div>

      {dialog && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#111827]/45 p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) closeDialog(); }}>
          <div className="my-auto w-full max-w-[520px] rounded-xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-[#111827]">
                  {dialog.type === "create" ? "Tạo tài khoản người dùng mới" :
                   dialog.type === "edit" ? `Chỉnh sửa tài khoản - ${activeDialogUser?.fullName ?? ""}` :
                   dialog.type === "lock" ? `Xác nhận khóa tài khoản - ${activeDialogUser?.fullName ?? ""}` :
                   `Cấp lại mật khẩu - ${activeDialogUser?.fullName ?? ""}`}
                </h3>
                <p className="mt-1 text-xs leading-5 text-[#6B7280]">
                  {dialog.type === "create" ? "Nhập đầy đủ thông tin bên dưới để tạo tài khoản mới trong hệ thống." :
                   dialog.type === "edit" ? "Cập nhật thông tin và vai trò của tài khoản người dùng." :
                   dialog.type === "lock" ? "Tài khoản sẽ không thể đăng nhập sau khi bị khóa." :
                   "Hệ thống sẽ tạo mật khẩu tạm mới cho tài khoản này."}
                </p>
              </div>
              <button type="button" onClick={closeDialog} disabled={loading} aria-label="Đóng" className="rounded-md p-1.5 text-[#6B7280] hover:bg-[#F3F4F6] disabled:opacity-40"><X size={19} /></button>
            </div>

            {(dialog.type === "create" || dialog.type === "edit") && !showResult && (
              <form onSubmit={submitForm} noValidate className="flex flex-col gap-3">
                <Field label="Họ và tên" required error={errors.fullName}>
                  <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Nhập họ và tên" className={inputClass(!!errors.fullName)} />
                </Field>
                <Field label="Email đăng nhập" required error={errors.email}>
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Nhập địa chỉ email" className={inputClass(!!errors.email)} />
                </Field>
                <Field label="Tên đăng nhập" required error={errors.username}>
                  <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="Nhập tên đăng nhập" className={inputClass(!!errors.username)} />
                </Field>
                <Field label="Vai trò" required error={errors.role}>
                  <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })} className={inputClass(false)}>
                    <option value="ADMIN">Quản trị viên (ADMIN)</option>
                    <option value="LEADER">Lãnh đạo (LEADER)</option>
                    <option value="INSPECTOR">Cán bộ kiểm tra (INSPECTOR)</option>
                  </select>
                </Field>
                <Field label="Đơn vị / Địa bàn phụ trách" required error={errors.unit}>
                  <input value={form.unit} onChange={(e) => { setForm({ ...form, unit: e.target.value }); if (errors.unit) setErrors((current) => ({ ...current, unit: undefined })); }} placeholder="Nhập đơn vị / địa bàn phụ trách" className={inputClass(!!errors.unit)} />
                </Field>
                {notice?.type === "error" && <InlineNotice notice={notice} />}
                <div className="mt-2 flex justify-end gap-2 border-t border-[#F3F4F6] pt-4">
                  <button type="button" onClick={closeDialog} disabled={loading} className="h-10 rounded-lg border border-[#E5E7EB] px-4 text-sm font-medium text-[#4B5563] hover:bg-[#F9FAFB]">Hủy</button>
                  <button type="submit" disabled={loading} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#6D28D9] px-4 text-sm font-semibold text-white hover:bg-[#5B21B6] disabled:cursor-not-allowed disabled:opacity-70">
                    {loading ? <><LoaderCircle size={16} className="animate-spin" /> Đang xử lý...</> : dialog.type === "create" ? "Lưu & tạo tài khoản" : "Cập nhật"}
                  </button>
                </div>
              </form>
            )}

            {(dialog.type === "create" || dialog.type === "edit") && showResult && notice && (
              <ResultPanel notice={notice} user={resultUser} onClose={closeDialog} />
            )}

            {dialog.type === "lock" && (
              <div className="flex flex-col gap-4">
                <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3 text-sm text-[#B91C1C]">
                  <div className="flex gap-2 font-semibold"><AlertCircle size={17} /> Lưu ý khi khóa tài khoản</div>
                  <p className="mt-1 pl-6 text-xs leading-5">Sau khi xác nhận, người dùng sẽ không thể đăng nhập hệ thống cho đến khi Quản trị viên mở khóa tài khoản.</p>
                </div>
                <p className="text-sm text-[#4B5563]">Bạn đang thực hiện khóa tài khoản <strong>{activeDialogUser?.fullName}</strong> ({activeDialogUser?.email}).</p>
                <Field label="Lý do khóa tài khoản" required error={lockReasonError}>
                  <textarea value={lockReason} onChange={(e) => { setLockReason(e.target.value); if (lockReasonError) setLockReasonError(""); }} rows={3} placeholder="Nhập lý do khóa tài khoản..." className={`w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-[#111827] outline-none transition focus:border-[#6D28D9] focus:ring-2 focus:ring-[#6D28D9]/10 ${lockReasonError ? "border-[#DC2626] bg-[#FEF2F2]" : "border-[#E5E7EB]"}`} aria-invalid={Boolean(lockReasonError)} />
                </Field>
                <p className="-mt-2 text-xs text-[#6B7280]">Lý do là thông tin bắt buộc và sẽ được lưu vào lịch sử thao tác (Audit Log).</p>
                <div className="flex justify-end gap-2 border-t border-[#F3F4F6] pt-4">
                  <button type="button" onClick={closeDialog} disabled={loading} className="h-10 rounded-lg border border-[#E5E7EB] px-4 text-sm">Hủy</button>
                  <button type="button" onClick={confirmLock} disabled={loading} className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#DC2626] px-4 text-sm font-semibold text-white disabled:opacity-60">{loading && <LoaderCircle size={16} className="animate-spin" />} Xác nhận khóa</button>
                </div>
              </div>
            )}

            {dialog.type === "reset" && !showResult && (
              <div className="flex flex-col gap-4">
                <div className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-4 text-sm">
                  <p className="text-[#6B7280]">Tài khoản</p><p className="mt-1 font-semibold">{activeDialogUser?.username}</p>
                  <p className="mt-3 text-[#6B7280]">Email nhận thông tin</p><p className="mt-1 font-medium">{activeDialogUser?.email}</p>
                </div>
                <p className="text-sm leading-6 text-[#4B5563]">Bạn có muốn cấp lại mật khẩu tạm cho tài khoản này không?</p>
                <div className="flex justify-end gap-2 border-t border-[#F3F4F6] pt-4">
                  <button type="button" onClick={closeDialog} className="h-10 rounded-lg border border-[#E5E7EB] px-4 text-sm">Đóng</button>
                  <button type="button" onClick={resetPassword} disabled={loading} className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#6D28D9] px-4 text-sm font-semibold text-white disabled:opacity-60">{loading ? <LoaderCircle size={16} className="animate-spin" /> : <KeyRound size={16} />} Cấp lại mật khẩu</button>
                </div>
              </div>
            )}

            {dialog.type === "reset" && showResult && (
              <div className="flex flex-col items-center gap-3 py-2 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#D1FAE5] text-[#059669]"><Check size={24} /></span>
                <h4 className="font-semibold text-[#111827]">Cấp lại mật khẩu thành công</h4>
                <p className="text-sm text-[#6B7280]">Mật khẩu tạm mới đã được tạo cho tài khoản {activeDialogUser?.username}.</p>
                <div className="w-full rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-3 text-left">
                  <p className="text-xs text-[#6B7280]">Mật khẩu tạm</p>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <strong className="font-mono text-[#111827]">{generatedPassword}</strong>
                    <button type="button" onClick={() => navigator.clipboard?.writeText(generatedPassword)} className="inline-flex items-center gap-1 text-xs font-medium text-[#6D28D9]"><Copy size={14} /> Sao chép</button>
                  </div>
                </div>
                <button type="button" onClick={closeDialog} className="mt-2 h-10 w-full rounded-lg bg-[#6D28D9] text-sm font-semibold text-white">Hoàn tất</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function inputClass(hasError: boolean) {
  return `h-10 w-full rounded-lg border bg-white px-3 text-sm text-[#111827] outline-none transition focus:border-[#6D28D9] focus:ring-2 focus:ring-[#6D28D9]/10 ${hasError ? "border-[#DC2626] bg-[#FEF2F2]" : "border-[#E5E7EB]"}`;
}

function Field({ label, required, error, children }: { label: string; required?: boolean; error?: string; children: ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-[#374151]">{label}{required && <span className="ml-1 text-[#DC2626]">*</span>}</label>
      {children}
      {error && <p className="mt-1 flex items-center gap-1 text-xs text-[#DC2626]"><AlertCircle size={13} />{error}</p>}
    </div>
  );
}

function InlineNotice({ notice }: { notice: Exclude<Notice, null> }) {
  return <div className="flex items-start gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3 text-sm text-[#B91C1C]"><AlertCircle size={17} className="mt-0.5 shrink-0" /><div><p className="font-semibold">{notice.title}</p><p className="mt-1 text-xs">{notice.message}</p></div></div>;
}

function ResultPanel({ notice, user, onClose }: { notice: Exclude<Notice, null>; user: User | null; onClose: () => void }) {
  const success = notice.type === "success";
  return (
    <div className="flex flex-col items-center gap-3 py-2 text-center">
      <span className={`flex h-12 w-12 items-center justify-center rounded-full ${success ? "bg-[#D1FAE5] text-[#059669]" : "bg-[#FEE2E2] text-[#DC2626]"}`}>{success ? <Check size={25} /> : <X size={25} />}</span>
      <h4 className="font-semibold text-[#111827]">{notice.title}</h4>
      <p className="max-w-sm text-sm leading-6 text-[#6B7280]">{notice.message}</p>
      {success && user && (
        <div className="w-full rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-4 text-left">
          <p className="mb-3 text-sm font-semibold text-[#111827]">Thông tin tài khoản vừa tạo</p>
          <div className="flex flex-col gap-2.5 text-sm">
            <SummaryLine label="Mã nhân sự" value={user.staffCode} />
            <SummaryLine label="Họ và tên" value={user.fullName} />
            <SummaryLine label="Vai trò" value={ROLE_LABELS[user.role]} />
            <div className="flex items-center justify-between gap-3"><span className="text-[#6B7280]">Trạng thái</span><span className="rounded-full bg-[#D1FAE5] px-2.5 py-1 text-xs font-semibold text-[#047857]">Hoạt động</span></div>
          </div>
        </div>
      )}
      <button type="button" onClick={onClose} className={`mt-2 h-10 w-full rounded-lg text-sm font-semibold text-white ${success ? "bg-[#6D28D9] hover:bg-[#5B21B6]" : "bg-[#DC2626] hover:bg-[#B91C1C]"}`}>{success ? "Hoàn tất" : "Đóng"}</button>
    </div>
  );
}

function SummaryLine({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between gap-3"><span className="text-[#6B7280]">{label}</span><span className="text-right font-medium text-[#111827]">{value}</span></div>;
}

interface StatCardProps { title: string; value: number; icon: ReactNode; color: string; background: string; }

function StatCard({ title, value, icon, color, background }: StatCardProps) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-[#E5E7EB] bg-white p-4">
      <div><p className="text-xs text-[#6B7280]">{title}</p><p className="mt-2 text-2xl font-semibold text-[#111827]">{String(value).padStart(2, "0")}</p></div>
      <div className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ color, backgroundColor: background }}>{icon}</div>
    </div>
  );
}

export default function Forbidden() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F9FAFB] p-6">
      <div className="rounded-card border border-[#E5E7EB] bg-white p-12 text-center shadow-sm">
        <h1 className="text-[24px] font-semibold text-[#111827]">403 - Không có quyền truy cập</h1>
        <p className="mt-2 text-[#374151]">
          Bạn không có quyền truy cập trang này theo vai trò đã phân công.
        </p>
        <a
          href="/login"
          className="mt-6 inline-flex items-center gap-2 text-sm text-[#2563EB] font-medium hover:text-[#1d4ed8]"
        >
          Đăng nhập lại
        </a>
      </div>
    </div>
  );
}

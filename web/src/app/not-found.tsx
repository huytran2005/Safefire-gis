export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F9FAFB] p-6">
      <div className="rounded-card border border-[#E5E7EB] bg-white p-12 text-center shadow-sm">
        <h1 className="text-[24px] font-semibold text-[#111827]">404 - Không tìm thấy trang</h1>
        <p className="mt-2 text-[#374151]">Trang bạn đang tìm kiếm không tồn tại.</p>
        <a
          href="/login"
          className="mt-6 inline-flex items-center gap-2 text-sm text-[#2563EB] font-medium hover:text-[#1d4ed8]"
        >
          Về trang đăng nhập
        </a>
      </div>
    </div>
  );
}

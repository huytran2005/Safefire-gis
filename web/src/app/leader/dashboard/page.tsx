export const instant = false;

/**
 * Trang ví dụ minh họa cách tích hợp một trang nghiệp vụ vào LeaderLayout.
 */
export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-[20px] font-semibold text-[#111827]">Dashboard Tổng quan</h2>
      </div>
      <div className="rounded-card border border-[#E5E7EB] bg-white p-6">
        <p className="text-[#374151] text-sm">
          Vùng này là nội dung trang nghiệp vụ (Content Area). Layout chỉ cung cấp
          <code>Outlet</code>; thành viên khác phát triển KPI/biểu đồ/bảng tại đây.
        </p>
      </div>
    </div>
  );
}

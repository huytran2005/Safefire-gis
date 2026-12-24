export const instant = false;

/**
 * Trang ví dụ minh họa cách tích hợp một trang nghiệp vụ vào AdminLayout.
 * Thành viên khác chỉ cần khai báo route và phát triển component trang,
 * Layout sẽ tự động render Header/Sidebar/ContentPanel và đặt component này vào Outlet.
 */
export default function TaiKhoanPage() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-[20px] font-semibold text-[#111827]">Quản lý tài khoản</h2>
      </div>
      <div className="rounded-card border border-[#E5E7EB] bg-white p-6">
        <p className="text-[#374151] text-sm">
          Vùng này là nội dung trang nghiệp vụ (Content Area). Layout chỉ cung cấp
          <code>Outlet</code>; thành viên khác phát triển form/bảng tại đây mà không
          cần sửa đổi cấu trúc Layout.
        </p>
      </div>
    </div>
  );
}

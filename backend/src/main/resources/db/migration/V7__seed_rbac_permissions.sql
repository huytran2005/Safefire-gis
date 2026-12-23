-- ============================================================================
-- V7: Seed RBAC permissions và role_permissions (dựa trên tài liệu menu & URD)
-- ============================================================================
-- LOẠI DỮ LIỆU: ĐỀ XUẤT MA TRẬN RBAC (chưa được duyệt chính thức)
-- Tham khảo: BẢNG CHI TIẾT ROLE & MENU CHỨC NĂNG (G1.8), URD, Features & Tech
-- Mô hình: 1 permission = 1 module nghiệp vụ; các cờ can_* trong role_permissions
--          biểu diễn quyền hành động chi tiết. Không tạo permission riêng cho
--          từng action để tránh trùng lặp với cờ boolean.
-- ============================================================================

-- Bảng permissions: unique uq_permissions_code (code)

INSERT INTO permissions (code, module_name, description)
SELECT 'dashboard_view', 'Tổng quan & Dashboard', 'Xem Dashboard điều hành, thẻ KPI, biểu đồ thống kê'
WHERE NOT EXISTS (SELECT 1 FROM permissions WHERE code = 'dashboard_view');

INSERT INTO permissions (code, module_name, description)
SELECT 'gis_mapping_view', 'Bản đồ số GIS', 'Xem bản đồ phân bố cơ sở, lớp hạ tầng chữa cháy, lọc theo địa bàn'
WHERE NOT EXISTS (SELECT 1 FROM permissions WHERE code = 'gis_mapping_view');

INSERT INTO permissions (code, module_name, description)
SELECT 'facility_management', 'Quản lý cơ sở PCCC', 'Xem, thêm, sửa, xóa hồ sơ cơ sở, tọa độ GIS, đánh giá nguy hiểm'
WHERE NOT EXISTS (SELECT 1 FROM permissions WHERE code = 'facility_management');

INSERT INTO permissions (code, module_name, description)
SELECT 'equipment_management', 'Quản lý thiết bị PCCC', 'Xem, thêm, sửa, xóa danh mục thiết bị PCCC, hạn kiểm định'
WHERE NOT EXISTS (SELECT 1 FROM permissions WHERE code = 'equipment_management');

INSERT INTO permissions (code, module_name, description)
SELECT 'fire_infrastructure_management', 'Quản lý hạ tầng chữa cháy', 'Xem, thêm, sửa, xóa trụ nước, trạm PCCC trên bản đồ'
WHERE NOT EXISTS (SELECT 1 FROM permissions WHERE code = 'fire_infrastructure_management');

INSERT INTO permissions (code, module_name, description)
SELECT 'inspection_plan_management', 'Lập kế hoạch kiểm tra', 'Xem, tạo dự thảo kế hoạch, chọn cơ sở, phân công đoàn kiểm tra'
WHERE NOT EXISTS (SELECT 1 FROM permissions WHERE code = 'inspection_plan_management');

INSERT INTO permissions (code, module_name, description)
SELECT 'inspection_plan_approval', 'Phê duyệt kế hoạch kiểm tra', 'Xem kế hoạch chờ duyệt, duyệt / từ chối / điều chỉnh, điều phối lại cán bộ'
WHERE NOT EXISTS (SELECT 1 FROM permissions WHERE code = 'inspection_plan_approval');

INSERT INTO permissions (code, module_name, description)
SELECT 'field_inspection', 'Kiểm tra thực địa & biên bản', 'Xem, thực hiện kiểm tra theo checklist, chụp ảnh, lập biên bản PDF, ký điện tử'
WHERE NOT EXISTS (SELECT 1 FROM permissions WHERE code = 'field_inspection');

INSERT INTO permissions (code, module_name, description)
SELECT 'violation_management', 'Theo dõi vi phạm', 'Xem, ghi nhận vi phạm, cập nhật khắc phục, theo dõi hạn chót, phúc tra'
WHERE NOT EXISTS (SELECT 1 FROM permissions WHERE code = 'violation_management');

INSERT INTO permissions (code, module_name, description)
SELECT 'report_management', 'Báo cáo & xuất file', 'Xem thống kê Dashboard, xuất báo cáo Excel/PDF định kỳ'
WHERE NOT EXISTS (SELECT 1 FROM permissions WHERE code = 'report_management');

INSERT INTO permissions (code, module_name, description)
SELECT 'user_rbac_management', 'Quản lý người dùng & phân quyền', 'Tạo/sửa/khóa tài khoản, cấu hình ma trận RBAC, phân vai trò'
WHERE NOT EXISTS (SELECT 1 FROM permissions WHERE code = 'user_rbac_management');

INSERT INTO permissions (code, module_name, description)
SELECT 'dictionary_management', 'Quản lý danh mục', 'Thêm/sửa/xóa loại cơ sở, mức vi phạm, thiết bị PCCC, đơn vị hành chính'
WHERE NOT EXISTS (SELECT 1 FROM permissions WHERE code = 'dictionary_management');

INSERT INTO permissions (code, module_name, description)
SELECT 'checklist_template_management', 'Quản lý biểu mẫu checklist', 'Thêm/sửa/xóa nhóm tiêu chí, kiểu trả lời, yêu cầu ảnh'
WHERE NOT EXISTS (SELECT 1 FROM permissions WHERE code = 'checklist_template_management');

INSERT INTO permissions (code, module_name, description)
SELECT 'system_administration', 'Quản trị hệ thống', 'Xem audit log, sao lưu & khôi phục, cấu hình tham số hệ thống'
WHERE NOT EXISTS (SELECT 1 FROM permissions WHERE code = 'system_administration');

-- Bảng role_permissions: PK composite (role_id, permission_id)
-- Tra cứu role_id bằng roles.code, permission_id bằng permissions.code (không hardcode ID)

-- ============================================================================
-- ADMIN: Toàn quyền tất cả module (tất cả cờ = TRUE)
-- ============================================================================

INSERT INTO role_permissions (role_id, permission_id, can_view, can_create, can_update, can_delete, can_approve, can_export)
SELECT r.id, p.id, TRUE, TRUE, TRUE, TRUE, TRUE, TRUE
FROM roles r, permissions p
WHERE r.code = 'ADMIN'
  AND p.code IN (
    'dashboard_view', 'gis_mapping_view', 'facility_management',
    'equipment_management', 'fire_infrastructure_management',
    'inspection_plan_management', 'inspection_plan_approval',
    'field_inspection', 'violation_management', 'report_management',
    'user_rbac_management', 'dictionary_management',
    'checklist_template_management', 'system_administration'
  )
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- ============================================================================
-- LEADER: Chỉ xem + Phê duyệt / Từ chối (theo menu doc: "Chỉ xem + Phê duyệt / Từ chối")
-- ============================================================================

-- Dashboard: chỉ xem
INSERT INTO role_permissions (role_id, permission_id, can_view, can_create, can_update, can_delete, can_approve, can_export)
SELECT r.id, p.id, TRUE, FALSE, FALSE, FALSE, FALSE, FALSE
FROM roles r, permissions p
WHERE r.code = 'LEADER' AND p.code = 'dashboard_view'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Bản đồ GIS: chỉ xem
INSERT INTO role_permissions (role_id, permission_id, can_view, can_create, can_update, can_delete, can_approve, can_export)
SELECT r.id, p.id, TRUE, FALSE, FALSE, FALSE, FALSE, FALSE
FROM roles r, permissions p
WHERE r.code = 'LEADER' AND p.code = 'gis_mapping_view'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Cơ sở PCCC: chỉ xem (menu: "Chỉ xem, không có nút Thêm/Sửa/Xóa")
INSERT INTO role_permissions (role_id, permission_id, can_view, can_create, can_update, can_delete, can_approve, can_export)
SELECT r.id, p.id, TRUE, FALSE, FALSE, FALSE, FALSE, FALSE
FROM roles r, permissions p
WHERE r.code = 'LEADER' AND p.code = 'facility_management'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Kế hoạch kiểm tra: chỉ xem
INSERT INTO role_permissions (role_id, permission_id, can_view, can_create, can_update, can_delete, can_approve, can_export)
SELECT r.id, p.id, TRUE, FALSE, FALSE, FALSE, FALSE, FALSE
FROM roles r, permissions p
WHERE r.code = 'LEADER' AND p.code = 'inspection_plan_management'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Phê duyệt kế hoạch: xem + duyệt (menu: "Bấm Duyệt / Từ chối")
INSERT INTO role_permissions (role_id, permission_id, can_view, can_create, can_update, can_delete, can_approve, can_export)
SELECT r.id, p.id, TRUE, FALSE, FALSE, FALSE, TRUE, FALSE
FROM roles r, permissions p
WHERE r.code = 'LEADER' AND p.code = 'inspection_plan_approval'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Kiểm tra thực địa & biên bản: chỉ xem (menu: "Bấm xem trước file PDF và tải về")
INSERT INTO role_permissions (role_id, permission_id, can_view, can_create, can_update, can_delete, can_approve, can_export)
SELECT r.id, p.id, TRUE, FALSE, FALSE, FALSE, FALSE, FALSE
FROM roles r, permissions p
WHERE r.code = 'LEADER' AND p.code = 'field_inspection'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Theo dõi vi phạm: chỉ xem (menu: "Chỉ xem")
INSERT INTO role_permissions (role_id, permission_id, can_view, can_create, can_update, can_delete, can_approve, can_export)
SELECT r.id, p.id, TRUE, FALSE, FALSE, FALSE, FALSE, FALSE
FROM roles r, permissions p
WHERE r.code = 'LEADER' AND p.code = 'violation_management'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Báo cáo & xuất file: xem + xuất (menu: "Bấm Xuất Excel / PDF")
INSERT INTO role_permissions (role_id, permission_id, can_view, can_create, can_update, can_delete, can_approve, can_export)
SELECT r.id, p.id, TRUE, FALSE, FALSE, FALSE, FALSE, TRUE
FROM roles r, permissions p
WHERE r.code = 'LEADER' AND p.code = 'report_management'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- LEADER không có quyền: user_rbac, dictionary, checklist_template, fire_infrastructure, system_administration

-- ============================================================================
-- INSPECTOR: Thêm / Sửa / Xóa + Kiểm tra hiện trường (theo menu doc)
-- ============================================================================

-- Bản đồ GIS: chỉ xem (địa bàn được phân công)
INSERT INTO role_permissions (role_id, permission_id, can_view, can_create, can_update, can_delete, can_approve, can_export)
SELECT r.id, p.id, TRUE, FALSE, FALSE, FALSE, FALSE, FALSE
FROM roles r, permissions p
WHERE r.code = 'INSPECTOR' AND p.code = 'gis_mapping_view'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Cơ sở PCCC: xem + thêm + sửa + xóa (menu: "Bảng cơ sở + nút Thêm mới, Sửa, Xóa")
INSERT INTO role_permissions (role_id, permission_id, can_view, can_create, can_update, can_delete, can_approve, can_export)
SELECT r.id, p.id, TRUE, TRUE, TRUE, TRUE, FALSE, FALSE
FROM roles r, permissions p
WHERE r.code = 'INSPECTOR' AND p.code = 'facility_management'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Thiết bị PCCC: xem + thêm + sửa + xóa (menu: "Thêm/Sửa/Xóa bình chữa cháy...")
INSERT INTO role_permissions (role_id, permission_id, can_view, can_create, can_update, can_delete, can_approve, can_export)
SELECT r.id, p.id, TRUE, TRUE, TRUE, TRUE, FALSE, FALSE
FROM roles r, permissions p
WHERE r.code = 'INSPECTOR' AND p.code = 'equipment_management'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Kế hoạch kiểm tra: xem + tạo (menu: "Nút Tạo kế hoạch ... Bấm Gửi duyệt")
INSERT INTO role_permissions (role_id, permission_id, can_view, can_create, can_update, can_delete, can_approve, can_export)
SELECT r.id, p.id, TRUE, TRUE, FALSE, FALSE, FALSE, FALSE
FROM roles r, permissions p
WHERE r.code = 'INSPECTOR' AND p.code = 'inspection_plan_management'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Kiểm tra thực địa & biên bản: xem + tạo (menu: thực hiện kiểm tra, lập biên bản)
INSERT INTO role_permissions (role_id, permission_id, can_view, can_create, can_update, can_delete, can_approve, can_export)
SELECT r.id, p.id, TRUE, TRUE, TRUE, FALSE, FALSE, FALSE
FROM roles r, permissions p
WHERE r.code = 'INSPECTOR' AND p.code = 'field_inspection'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Theo dõi vi phạm: xem + sửa (menu: "Cập nhật khắc phục", "đổi trạng thái Đã khắc phục")
INSERT INTO role_permissions (role_id, permission_id, can_view, can_create, can_update, can_delete, can_approve, can_export)
SELECT r.id, p.id, TRUE, FALSE, TRUE, FALSE, FALSE, FALSE
FROM roles r, permissions p
WHERE r.code = 'INSPECTOR' AND p.code = 'violation_management'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Báo cáo & xuất file: xem + xuất (menu: "xuất file PDF/Excel")
INSERT INTO role_permissions (role_id, permission_id, can_view, can_create, can_update, can_delete, can_approve, can_export)
SELECT r.id, p.id, TRUE, FALSE, FALSE, FALSE, FALSE, TRUE
FROM roles r, permissions p
WHERE r.code = 'INSPECTOR' AND p.code = 'report_management'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- INSPECTOR không có quyền: inspection_plan_approval, user_rbac, dictionary, checklist_template, fire_infrastructure, system_administration

COMMENT ON TABLE permissions IS 'Dữ liệu mẫu dev: danh mục quyền RBAC theo ma trận phân chức năng G1.8.';
COMMENT ON TABLE role_permissions IS 'Dữ liệu mẫu dev: ma trận phân quyền ADMIN / LEADER / INSPECTOR.';

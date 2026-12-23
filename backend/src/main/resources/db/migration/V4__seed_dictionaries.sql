-- ============================================================================
-- V4: Seed danh mục nghiệp vụ (facility_types, violation_levels, equipment_categories)
-- ============================================================================
-- LOÀI DỮ LIỆU: MẪU GIẢ LẬP CHO PHÁT TRIỂN (development sample)
-- Không phải danh mục pháp lý chính thức.
-- Tham khảo từ URD và Features & Tech: Nghị định 136/2020/NĐ-CP, Thông tư 149/2020.
-- ============================================================================

-- facility_types: unique uq_facility_types_code (code)
-- CHECK: status IN ('ACTIVE', 'INACTIVE')

INSERT INTO facility_types (code, name, description, status)
SELECT 'LOAI_NHA_O', 'Nhà ở', 'Loại hình cơ sở nhà ở, chung cư', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM facility_types WHERE code = 'LOAI_NHA_O');

INSERT INTO facility_types (code, name, description, status)
SELECT 'LOAI_NHA_MAY', 'Nhà máy xưởng', 'Loại hình cơ sở sản xuất, chế biến', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM facility_types WHERE code = 'LOAI_NHA_MAY');

INSERT INTO facility_types (code, name, description, status)
SELECT 'LOAI_KHO_BAI', 'Kho bãi', 'Loại hình cơ sở kho bãi, lưu trữ', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM facility_types WHERE code = 'LOAI_KHO_BAI');

INSERT INTO facility_types (code, name, description, status)
SELECT 'LOAI_CHUNG_CU', 'Chung cư', 'Loại hình cơ sở chung cư tập thể', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM facility_types WHERE code = 'LOAI_CHUNG_CU');

INSERT INTO facility_types (code, name, description, status)
SELECT 'LOAI_TRUNG_TAM', 'Trung tâm thương mại', 'Loại hình cơ sở thương mại, dịch vụ', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM facility_types WHERE code = 'LOAI_TRUNG_TAM');

INSERT INTO facility_types (code, name, description, status)
SELECT 'LOAI_TRUONG_HOC', 'Trường học', 'Loại hình cơ sở giáo dục, trường mầm non, tiểu học, trung học', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM facility_types WHERE code = 'LOAI_TRUONG_HOC');

INSERT INTO facility_types (code, name, description, status)
SELECT 'LOAI_BENH_VIEN', 'Bệnh viện', 'Loại hình cơ sở y tế, bệnh viện, phòng khám', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM facility_types WHERE code = 'LOAI_BENH_VIEN');

-- violation_levels: unique uq_violation_levels_code (code)
-- CHECK: max_remediation_days > 0, status IN ('ACTIVE', 'INACTIVE')

INSERT INTO violation_levels (code, name, max_remediation_days, remediation_guidance, status)
SELECT 'CAP_DO_NHE', 'Vi phạm nhẹ', 15, 'Khắc phục trong vòng 15 ngày', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM violation_levels WHERE code = 'CAP_DO_NHE');

INSERT INTO violation_levels (code, name, max_remediation_days, remediation_guidance, status)
SELECT 'CAP_DO_TRUNG_BINH', 'Vi phạm trung bình', 30, 'Khắc phục trong vòng 30 ngày', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM violation_levels WHERE code = 'CAP_DO_TRUNG_BINH');

INSERT INTO violation_levels (code, name, max_remediation_days, remediation_guidance, status)
SELECT 'CAP_DO_NGHIEM_TRONG', 'Vi phạm nghiêm trọng', 7, 'Khắc phục trong vòng 7 ngày, báo cáo lãnh đạo', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM violation_levels WHERE code = 'CAP_DO_NGHIEM_TRONG');

-- equipment_categories: unique uq_equipment_categories_code (code)
-- CHECK: status IN ('ACTIVE', 'INACTIVE')
-- Tham khảo Features & Tech: bình chữa cháy, sprinkler, họng nước, máy bơm, thang thoát hiểm, hệ thống báo cháy tự động

INSERT INTO equipment_categories (code, name, description, status)
SELECT 'BINH_CHUA_CHAY', 'Bình chữa cháy', 'Thiết bị chữa cháy cầm tay theo Thông tư 149/2020', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM equipment_categories WHERE code = 'BINH_CHUA_CHAY');

INSERT INTO equipment_categories (code, name, description, status)
SELECT 'HE_THONG_SPRINKLER', 'Hệ thống sprinkler', 'Hệ thống phun nước tự động chữa cháy', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM equipment_categories WHERE code = 'HE_THONG_SPRINKLER');

INSERT INTO equipment_categories (code, name, description, status)
SELECT 'HONG_NUOC', 'Hống nước', 'Nguồn nước, hệ thống họng nước chữa cháy', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM equipment_categories WHERE code = 'HONG_NUOC');

INSERT INTO equipment_categories (code, name, description, status)
SELECT 'MAY_BOM', 'Máy bơm', 'Máy bơm tăng áp chữa cháy', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM equipment_categories WHERE code = 'MAY_BOM');

INSERT INTO equipment_categories (code, name, description, status)
SELECT 'THANG_THOAT_HIEM', 'Thang thoát hiểm', 'Thang di động thoát hiểm', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM equipment_categories WHERE code = 'THANG_THOAT_HIEM');

INSERT INTO equipment_categories (code, name, description, status)
SELECT 'BAO_CHAY_TU_DONG', 'Hệ thống báo cháy tự động', 'Hệ thống báo cháy, khói, nhiệt tự động', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM equipment_categories WHERE code = 'BAO_CHAY_TU_DONG');

COMMENT ON TABLE facility_types IS 'Dữ liệu mẫu dev: danh mục loại hình cơ sở PCCC — không phải danh mục pháp lý chính thức.';
COMMENT ON TABLE violation_levels IS 'Dữ liệu mẫu dev: danh mục mức độ vi phạm — không phải danh mục pháp lý chính thức.';
COMMENT ON TABLE equipment_categories IS 'Dữ liệu mẫu dev: danh mục thiết bị PCCC — không phải danh mục pháp lý chính thức.';

-- ============================================================================
-- V3: Seed administrative_units và organizations (dữ liệu mẫu phát triển)
-- ============================================================================
-- LOÀI DỮ LIỆU: MẪU GIẢ LẬP CHO PHÁT TRIỂN (development sample)
-- Không phải danh mục hành chính pháp lý chính thức.
-- Khu vực tham khảo: Thành phố Hồ Chí Minh (chỉ dùng làm mẫu dev).
-- ============================================================================

-- Bảng administrative_units: unique constraint uq_administrative_units_code (code)
-- Thứ tự: cấp cha trước, cấp con sau (dùng subquery tra cứu parent_id bằng code)

INSERT INTO administrative_units (code, name, level_type, parent_id, status)
SELECT 'TPHCM', 'Thành phố Hồ Chí Minh', 'THÀNH PHỐ', NULL, 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM administrative_units WHERE code = 'TPHCM');

INSERT INTO administrative_units (code, name, level_type, parent_id, status)
SELECT 'QUAN1', 'Quận 1', 'QUẬN',
       (SELECT id FROM administrative_units WHERE code = 'TPHCM'), 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM administrative_units WHERE code = 'QUAN1');

INSERT INTO administrative_units (code, name, level_type, parent_id, status)
SELECT 'QUAN2', 'Quận 2', 'QUẬN',
       (SELECT id FROM administrative_units WHERE code = 'TPHCM'), 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM administrative_units WHERE code = 'QUAN2');

INSERT INTO administrative_units (code, name, level_type, parent_id, status)
SELECT 'PHUONG_BENNGHE', 'Phường Bến Nghé', 'PHƯỜNG',
       (SELECT id FROM administrative_units WHERE code = 'QUAN1'), 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM administrative_units WHERE code = 'PHUONG_BENNGHE');

INSERT INTO administrative_units (code, name, level_type, parent_id, status)
SELECT 'PHUONG_BENTAY', 'Phường Bến Tây', 'PHƯỜNG',
       (SELECT id FROM administrative_units WHERE code = 'QUAN1'), 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM administrative_units WHERE code = 'PHUONG_BENTAY');

INSERT INTO administrative_units (code, name, level_type, parent_id, status)
SELECT 'PHUONG_ANPHU', 'Phường An Phú', 'PHƯỜNG',
       (SELECT id FROM administrative_units WHERE code = 'QUAN2'), 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM administrative_units WHERE code = 'PHUONG_ANPHU');

-- Bảng organizations: unique constraint uq_organizations_code (code)
-- Tra cứu administrative_unit_id bằng code (không hardcode ID)

INSERT INTO organizations (code, name, administrative_unit_id, status)
SELECT 'DOI_PCCC_QUAN1', 'Đội PCCC Quận 1',
       (SELECT id FROM administrative_units WHERE code = 'QUAN1'), 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM organizations WHERE code = 'DOI_PCCC_QUAN1');

INSERT INTO organizations (code, name, administrative_unit_id, status)
SELECT 'DOI_PCCC_QUAN2', 'Đội PCCC Quận 2',
       (SELECT id FROM administrative_units WHERE code = 'QUAN2'), 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM organizations WHERE code = 'DOI_PCCC_QUAN2');

INSERT INTO organizations (code, name, administrative_unit_id, status)
SELECT 'TRUNG_TAM_PCCC_TPHCM', 'Trung tâm PCCC TP.HCM',
       (SELECT id FROM administrative_units WHERE code = 'TPHCM'), 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM organizations WHERE code = 'TRUNG_TAM_PCCC_TPHCM');

COMMENT ON TABLE administrative_units IS 'Dữ liệu mẫu dev: đơn vị hành chính TP.HCM (hàydạn, phường) — không phải danh mục pháp lý chính thức.';
COMMENT ON TABLE organizations IS 'Dữ liệu mẫu dev: đơn vị quản lý PCCC — không phải danh mục pháp lý chính thức.';

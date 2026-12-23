-- ============================================================================
-- V5: Seed facilities, facility_equipments, fire_infrastructure (dữ liệu mẫu)
-- ============================================================================
-- LOÀI DỮ LIỆU: MẪU GIẢ LẬP CHO PHÁT TRIỂN (development sample)
-- Tọa độ kinh độ/vĩ độ là GIẢ LẬP cho development, không khẳng định là vị trí thực.
-- SRID 4326 do trigger trong V2 tự sinh từ latitude/longitude (BEFORE INSERT OR UPDATE).
-- Không tự insert gps_point hoặc geo_point.
-- ============================================================================

-- Bảng facilities: unique uq_facilities_facility_code (facility_code)
-- FK: facility_type_id (facility_types), administrative_unit_id (administrative_units),
--     organization_id (organizations)
-- CHECK: latitude BETWEEN -90 AND 90, longitude BETWEEN -180 AND 180
-- Trigger sync_facility_gps_point: BEFORE INSERT, ST_MakePoint(longitude, latitude), SRID 4326

INSERT INTO facilities (
  facility_code, name, tax_code, economic_type,
  facility_type_id, parent_facility_id, administrative_unit_id, organization_id,
  address, area_or_volume, appendix_category, inspection_cycle_months,
  latitude, longitude, safety_status, needs_legal_update
)
SELECT
  'F001', 'Cơ sở A - Nhà sản xuất thực phẩm', '0103456789', 'Doanh nghiệp tư nhân',
  (SELECT id FROM facility_types WHERE code = 'LOAI_NHA_MAY'), NULL,
  (SELECT id FROM administrative_units WHERE code = 'QUAN1'),
  (SELECT id FROM organizations WHERE code = 'DOI_PCCC_QUAN1'),
  '123 Đường Lê Lợi, Phường Bến Nghé, Quận 1, TP.HCM',
  5000.00, NULL, 12,
  10.7769000, 106.6982000, 'AN_TOAN', FALSE
WHERE NOT EXISTS (SELECT 1 FROM facilities WHERE facility_code = 'F001');

INSERT INTO facilities (
  facility_code, name, tax_code, economic_type,
  facility_type_id, parent_facility_id, administrative_unit_id, organization_id,
  address, area_or_volume, appendix_category, inspection_cycle_months,
  latitude, longitude, safety_status, needs_legal_update
)
SELECT
  'F002', 'Cơ sở B - Chung cư cao cấp', '0103456790', 'Doanh nghiệp tư nhân',
  (SELECT id FROM facility_types WHERE code = 'LOAI_CHUNG_CU'), NULL,
  (SELECT id FROM administrative_units WHERE code = 'QUAN1'),
  (SELECT id FROM organizations WHERE code = 'DOI_PCCC_QUAN1'),
  '456 Đường Nguyễn Huệ, Phường Bến Tây, Quận 1, TP.HCM',
  12000.00, NULL, 6,
  10.7795000, 106.7012000, 'AN_TOAN', FALSE
WHERE NOT EXISTS (SELECT 1 FROM facilities WHERE facility_code = 'F002');

INSERT INTO facilities (
  facility_code, name, tax_code, economic_type,
  facility_type_id, parent_facility_id, administrative_unit_id, organization_id,
  address, area_or_volume, appendix_category, inspection_cycle_months,
  latitude, longitude, safety_status, needs_legal_update
)
SELECT
  'F003', 'Cơ sở C - Kho bãi hàng hóa', '0103456791', 'Doanh nghiệp tư nhân',
  (SELECT id FROM facility_types WHERE code = 'LOAI_KHO_BAI'), NULL,
  (SELECT id FROM administrative_units WHERE code = 'QUAN2'),
  (SELECT id FROM organizations WHERE code = 'DOI_PCCC_QUAN2'),
  '789 Đường Trần Hưng Đạo, Phường An Phú, Quận 2, TP.HCM',
  8000.00, NULL, 12,
  10.7913000, 106.7234000, 'CANH_BAO', FALSE
WHERE NOT EXISTS (SELECT 1 FROM facilities WHERE facility_code = 'F003');

INSERT INTO facilities (
  facility_code, name, tax_code, economic_type,
  facility_type_id, parent_facility_id, administrative_unit_id, organization_id,
  address, area_or_volume, appendix_category, inspection_cycle_months,
  latitude, longitude, safety_status, needs_legal_update
)
SELECT
  'F004', 'Cơ sở D - Trung tâm thương mại', '0103456792', 'Doanh nghiệp tư nhân',
  (SELECT id FROM facility_types WHERE code = 'LOAI_TRUNG_TAM'), NULL,
  (SELECT id FROM administrative_units WHERE code = 'QUAN1'),
  (SELECT id FROM organizations WHERE code = 'DOI_PCCC_QUAN1'),
  '101 Đường Đồng Khởi, Phường Bến Nghé, Quận 1, TP.HCM',
  25000.00, NULL, 6,
  10.7812000, 106.7005000, 'AN_TOAN', FALSE
WHERE NOT EXISTS (SELECT 1 FROM facilities WHERE facility_code = 'F004');

INSERT INTO facilities (
  facility_code, name, tax_code, economic_type,
  facility_type_id, parent_facility_id, administrative_unit_id, organization_id,
  address, area_or_volume, appendix_category, inspection_cycle_months,
  latitude, longitude, safety_status, needs_legal_update
)
SELECT
  'F005', 'Cơ sở E - Trường mầm non', '0103456793', 'Công lập',
  (SELECT id FROM facility_types WHERE code = 'LOAI_TRUONG_HOC'), NULL,
  (SELECT id FROM administrative_units WHERE code = 'QUAN2'),
  (SELECT id FROM organizations WHERE code = 'DOI_PCCC_QUAN2'),
  '202 Đường Lê Văn Việt, Phường An Phú, Quận 2, TP.HCM',
  3000.00, NULL, 12,
  10.7938000, 106.7251000, 'AN_TOAN', FALSE
WHERE NOT EXISTS (SELECT 1 FROM facilities WHERE facility_code = 'F005');

-- Bảng facility_equipments: KHÔNG có unique constraint code (PK identity)
-- Dùng WHERE NOT EXISTS trên (facility_id, equipment_category_id) để tránh duplicate
-- FK: facility_id (facilities), equipment_category_id (equipment_categories)
-- CHECK: quantity > 0

INSERT INTO facility_equipments (facility_id, equipment_category_id, equipment_name, quantity, location_note, inspection_due_date, condition_note)
SELECT
  (SELECT id FROM facilities WHERE facility_code = 'F001'),
  (SELECT id FROM equipment_categories WHERE code = 'BINH_CHUA_CHAY'),
  'Bình chữa cháy ABC khô 6kg', 10,
  'Tầng 1, gần cửa vào chính', '2027-06-30', 'Tốt, đã kiểm định'
WHERE NOT EXISTS (
  SELECT 1 FROM facility_equipments fe
  JOIN facilities f ON fe.facility_id = f.id
  JOIN equipment_categories ec ON fe.equipment_category_id = ec.id
  WHERE f.facility_code = 'F001' AND ec.code = 'BINH_CHUA_CHAY'
);

INSERT INTO facility_equipments (facility_id, equipment_category_id, equipment_name, quantity, location_note, inspection_due_date, condition_note)
SELECT
  (SELECT id FROM facilities WHERE facility_code = 'F001'),
  (SELECT id FROM equipment_categories WHERE code = 'HE_THONG_SPRINKLER'),
  'Hệ thống sprinkler tự động', 1,
  'Sàn kho hàng', '2027-12-31', 'Tốt'
WHERE NOT EXISTS (
  SELECT 1 FROM facility_equipments fe
  JOIN facilities f ON fe.facility_id = f.id
  JOIN equipment_categories ec ON fe.equipment_category_id = ec.id
  WHERE f.facility_code = 'F001' AND ec.code = 'HE_THONG_SPRINKLER'
);

INSERT INTO facility_equipments (facility_id, equipment_category_id, equipment_name, quantity, location_note, inspection_due_date, condition_note)
SELECT
  (SELECT id FROM facilities WHERE facility_code = 'F002'),
  (SELECT id FROM equipment_categories WHERE code = 'BINH_CHUA_CHAY'),
  'Bình chữa cháy CO2 5kg', 5,
  'Tầng trần lầu 2', '2027-03-15', 'Tốt'
WHERE NOT EXISTS (
  SELECT 1 FROM facility_equipments fe
  JOIN facilities f ON fe.facility_id = f.id
  JOIN equipment_categories ec ON fe.equipment_category_id = ec.id
  WHERE f.facility_code = 'F002' AND ec.code = 'BINH_CHUA_CHAY'
);

INSERT INTO facility_equipments (facility_id, equipment_category_id, equipment_name, quantity, location_note, inspection_due_date, condition_note)
SELECT
  (SELECT id FROM facilities WHERE facility_code = 'F002'),
  (SELECT id FROM equipment_categories WHERE code = 'THANG_THOAT_HIEM'),
  'Thang thoát hiểm di động', 2,
  'Lầu 5, hành ngang nam', '2028-01-10', 'Mới'
WHERE NOT EXISTS (
  SELECT 1 FROM facility_equipments fe
  JOIN facilities f ON fe.facility_id = f.id
  JOIN equipment_categories ec ON fe.equipment_category_id = ec.id
  WHERE f.facility_code = 'F002' AND ec.code = 'THANG_THOAT_HIEM'
);

INSERT INTO facility_equipments (facility_id, equipment_category_id, equipment_name, quantity, location_note, inspection_due_date, condition_note)
SELECT
  (SELECT id FROM facilities WHERE facility_code = 'F003'),
  (SELECT id FROM equipment_categories WHERE code = 'HONG_NUOC'),
  'Hống nước chữa cháy', 3,
  'Sân trước kho', '2027-09-30', 'Cần kiểm tra áp lực'
WHERE NOT EXISTS (
  SELECT 1 FROM facility_equipments fe
  JOIN facilities f ON fe.facility_id = f.id
  JOIN equipment_categories ec ON fe.equipment_category_id = ec.id
  WHERE f.facility_code = 'F003' AND ec.code = 'HONG_NUOC'
);

INSERT INTO facility_equipments (facility_id, equipment_category_id, equipment_name, quantity, location_note, inspection_due_date, condition_note)
SELECT
  (SELECT id FROM facilities WHERE facility_code = 'F003'),
  (SELECT id FROM equipment_categories WHERE code = 'MAY_BOM'),
  'Máy bơm tăng áp 5HP', 1,
  'Phòng máy泵', '2027-08-15', 'Đang vận hành'
WHERE NOT EXISTS (
  SELECT 1 FROM facility_equipments fe
  JOIN facilities f ON fe.facility_id = f.id
  JOIN equipment_categories ec ON fe.equipment_category_id = ec.id
  WHERE f.facility_code = 'F003' AND ec.code = 'MAY_BOM'
);

INSERT INTO facility_equipments (facility_id, equipment_category_id, equipment_name, quantity, location_note, inspection_due_date, condition_note)
SELECT
  (SELECT id FROM facilities WHERE facility_code = 'F004'),
  (SELECT id FROM equipment_categories WHERE code = 'BAO_CHAY_TU_DONG'),
  'Hệ thống báo cháy tự động', 1,
  'Trung tâm điều khiển tòa nhà', '2027-11-30', 'Tốt'
WHERE NOT EXISTS (
  SELECT 1 FROM facility_equipments fe
  JOIN facilities f ON fe.facility_id = f.id
  JOIN equipment_categories ec ON fe.equipment_category_id = ec.id
  WHERE f.facility_code = 'F004' AND ec.code = 'BAO_CHAY_TU_DONG'
);

INSERT INTO facility_equipments (facility_id, equipment_category_id, equipment_name, quantity, location_note, inspection_due_date, condition_note)
SELECT
  (SELECT id FROM facilities WHERE facility_code = 'F005'),
  (SELECT id FROM equipment_categories WHERE code = 'BINH_CHUA_CHAY'),
  'Bình chữa cháy nước 9L', 8,
  'Hành lang mỗi lớp', '2027-05-20', 'Tốt'
WHERE NOT EXISTS (
  SELECT 1 FROM facility_equipments fe
  JOIN facilities f ON fe.facility_id = f.id
  JOIN equipment_categories ec ON fe.equipment_category_id = ec.id
  WHERE f.facility_code = 'F005' AND ec.code = 'BINH_CHUA_CHAY'
);

-- Bảng fire_infrastructure: unique uq_fire_infrastructure_code (code)
-- FK: administrative_unit_id (administrative_units)
-- CHECK: infrastructure_type IN ('FIRE_HYDRANT','FIRE_STATION')
-- CHECK: latitude BETWEEN -90 AND 90, longitude BETWEEN -180 AND 180
-- Trigger sync_fire_infrastructure_geo_point: BEFORE INSERT, ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)

INSERT INTO fire_infrastructure (code, name, infrastructure_type, administrative_unit_id, latitude, longitude, operational_status, pressure_value, flow_rate_value, last_checked_at)
SELECT
  'FH001', 'Trụ nước chữa cháy Bến Nghé', 'FIRE_HYDRANT',
  (SELECT id FROM administrative_units WHERE code = 'QUAN1'),
  10.7754000, 106.6978000, 'HOAT_DONG', 6.50, 150.00, '2026-12-01'
WHERE NOT EXISTS (SELECT 1 FROM fire_infrastructure WHERE code = 'FH001');

INSERT INTO fire_infrastructure (code, name, infrastructure_type, administrative_unit_id, latitude, longitude, operational_status, pressure_value, flow_rate_value, last_checked_at)
SELECT
  'FH002', 'Trụ nước chữa cháy Đồng Khởi', 'FIRE_HYDRANT',
  (SELECT id FROM administrative_units WHERE code = 'QUAN1'),
  10.7820000, 106.7010000, 'HOAT_DONG', 7.00, 160.00, '2026-11-15'
WHERE NOT EXISTS (SELECT 1 FROM fire_infrastructure WHERE code = 'FH002');

INSERT INTO fire_infrastructure (code, name, infrastructure_type, administrative_unit_id, latitude, longitude, operational_status, pressure_value, flow_rate_value, last_checked_at)
SELECT
  'FS001', 'Trạm PCCC Quận 1', 'FIRE_STATION',
  (SELECT id FROM administrative_units WHERE code = 'QUAN1'),
  10.7800000, 106.7000000, 'HOAT_DONG', NULL, NULL, '2026-10-20'
WHERE NOT EXISTS (SELECT 1 FROM fire_infrastructure WHERE code = 'FS001');

INSERT INTO fire_infrastructure (code, name, infrastructure_type, administrative_unit_id, latitude, longitude, operational_status, pressure_value, flow_rate_value, last_checked_at)
SELECT
  'FS002', 'Trạm PCCC Quận 2', 'FIRE_STATION',
  (SELECT id FROM administrative_units WHERE code = 'QUAN2'),
  10.7900000, 106.7200000, 'HOAT_DONG', NULL, NULL, '2026-09-10'
WHERE NOT EXISTS (SELECT 1 FROM fire_infrastructure WHERE code = 'FS002');

COMMENT ON TABLE facilities IS 'Dữ liệu mẫu dev: cơ sở PCCC với tọa độ GPS giả lập (TP.HCM) — không phải vị trí thực.';
COMMENT ON TABLE facility_equipments IS 'Dữ liệu mẫu dev: thiết bị PCCC tại các cơ sở mẫu.';
COMMENT ON TABLE fire_infrastructure IS 'Dữ liệu mẫu dev: hạ tầng chữa cháy với tọa độ giả lập (TP.HCM) — không phải vị trí thực.';

-- ============================================================================
-- V9: Seed dữ liệu mẫu cho các bảng vận hành còn thiếu (14 bảng)
-- ============================================================================
-- LOẠI DỮ LIỆU: MẪU GIẢ LẬP CHO PHÁT TRIỂN (development sample)
-- Không phải dữ liệu vận hành thực tế.
-- Tất cả INSERT dùng ON CONFLICT hoặc WHERE NOT EXISTS để idempotent.
-- Tra cứu ID bằng code/username/version_label/sort_order (không hardcode ID).
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. facility_contacts (depends: facilities)
--    Unique: không có. Dùng WHERE NOT EXISTS trên (facility_id, full_name).
-- ----------------------------------------------------------------------------

INSERT INTO facility_contacts (facility_id, full_name, position_title, phone, email, is_primary)
SELECT f.id, 'Nguyễn Văn An', 'Chủ cơ sở', '0901111111', 'an.nguyen@cosoa.com.vn', TRUE
FROM facilities f
WHERE f.facility_code = 'F001'
  AND NOT EXISTS (
    SELECT 1 FROM facility_contacts fc
    WHERE fc.facility_id = f.id AND fc.full_name = 'Nguyễn Văn An'
  );

INSERT INTO facility_contacts (facility_id, full_name, position_title, phone, email, is_primary)
SELECT f.id, 'Trần Thị Bình', 'Phòng hành chính', '0901222222', 'binh.tran@cosob.com.vn', TRUE
FROM facilities f
WHERE f.facility_code = 'F002'
  AND NOT EXISTS (
    SELECT 1 FROM facility_contacts fc
    WHERE fc.facility_id = f.id AND fc.full_name = 'Trần Thị Bình'
  );

INSERT INTO facility_contacts (facility_id, full_name, position_title, phone, email, is_primary)
SELECT f.id, 'Lê Văn Cường', 'Kho tổng hợp', '0901333333', 'cuong.le@coc.com.vn', TRUE
FROM facilities f
WHERE f.facility_code = 'F003'
  AND NOT EXISTS (
    SELECT 1 FROM facility_contacts fc
    WHERE fc.facility_id = f.id AND fc.full_name = 'Lê Văn Cường'
  );

INSERT INTO facility_contacts (facility_id, full_name, position_title, phone, email, is_primary)
SELECT f.id, 'Phạm Thị Dung', 'Quản lý tòa nhà', '0901444444', 'dung.pham@tttm.com.vn', TRUE
FROM facilities f
WHERE f.facility_code = 'F004'
  AND NOT EXISTS (
    SELECT 1 FROM facility_contacts fc
    WHERE fc.facility_id = f.id AND fc.full_name = 'Phạm Thị Dung'
  );

INSERT INTO facility_contacts (facility_id, full_name, position_title, phone, email, is_primary)
SELECT f.id, 'Hoàng Văn Em', 'Giám hiệu', '0901555555', 'em.hoang@mtn.edu.vn', TRUE
FROM facilities f
WHERE f.facility_code = 'F005'
  AND NOT EXISTS (
    SELECT 1 FROM facility_contacts fc
    WHERE fc.facility_id = f.id AND fc.full_name = 'Hoàng Văn Em'
  );

-- ----------------------------------------------------------------------------
-- 2. hazard_assessments (depends: facilities, users)
--    Unique: không có. Dùng WHERE NOT EXISTS trên (facility_id, assessed_at).
--    CHECK: risk_score BETWEEN 0 AND 100.
-- ----------------------------------------------------------------------------

INSERT INTO hazard_assessments (facility_id, risk_score, risk_level, assessed_by, assessed_at)
SELECT f.id, 45.50, 'TRUNG BÌNH', u.id, '2026-11-01 08:00:00+07'
FROM facilities f, users u
WHERE f.facility_code = 'F001' AND u.username = 'inspector_demo'
  AND NOT EXISTS (
    SELECT 1 FROM hazard_assessments ha
    WHERE ha.facility_id = f.id AND ha.assessed_at = '2026-11-01 08:00:00+07'::timestamptz
  );

INSERT INTO hazard_assessments (facility_id, risk_score, risk_level, assessed_by, assessed_at)
SELECT f.id, 78.00, 'CAO', u.id, '2026-11-02 09:30:00+07'
FROM facilities f, users u
WHERE f.facility_code = 'F003' AND u.username = 'inspector_demo'
  AND NOT EXISTS (
    SELECT 1 FROM hazard_assessments ha
    WHERE ha.facility_id = f.id AND ha.assessed_at = '2026-11-02 09:30:00+07'::timestamptz
  );

INSERT INTO hazard_assessments (facility_id, risk_score, risk_level, assessed_by, assessed_at)
SELECT f.id, 32.00, 'THAP', u.id, '2026-11-03 10:00:00+07'
FROM facilities f, users u
WHERE f.facility_code = 'F005' AND u.username = 'inspector_demo'
  AND NOT EXISTS (
    SELECT 1 FROM hazard_assessments ha
    WHERE ha.facility_id = f.id AND ha.assessed_at = '2026-11-03 10:00:00+07'::timestamptz
  );

-- ----------------------------------------------------------------------------
-- 3. inspection_plans (depends: users)
--    Unique: uq_inspection_plans_plan_code (plan_code).
--    CHECK: approval_status IN ('DRAFT','PENDING_APPROVAL','NEEDS_REVISION','APPROVED','REJECTED')
--           end_date >= start_date
-- ----------------------------------------------------------------------------

INSERT INTO inspection_plans (plan_code, title, period_type, inspection_type, start_date, end_date, description, approval_status, created_by, approved_by, decided_at)
SELECT 'KP2026-001', 'Kế hoạch kiểm tra định kỳ quý IV/2026 Quận 1', 'QUY', 'ĐỊNH KỲ',
       '2026-10-01', '2026-12-31', 'Kiểm tra định kỳ các cơ sở tại Quận 1', 'APPROVED',
       (SELECT id FROM users WHERE username = 'leader_demo'),
       (SELECT id FROM users WHERE username = 'admin_demo'),
       '2026-09-25 14:00:00+07'
WHERE NOT EXISTS (SELECT 1 FROM inspection_plans WHERE plan_code = 'KP2026-001');

INSERT INTO inspection_plans (plan_code, title, period_type, inspection_type, start_date, end_date, description, approval_status, created_by, approved_by, decided_at)
SELECT 'KP2026-002', 'Kế hoạch kiểm tra đột xuất Quận 2', 'THANG', 'ĐỘT XUẤT',
       '2026-11-01', '2026-11-30', 'Kiểm tra đột xuất các cơ sở cao risques tại Quận 2', 'PENDING_APPROVAL',
       (SELECT id FROM users WHERE username = 'inspector_demo'),
       NULL, NULL
WHERE NOT EXISTS (SELECT 1 FROM inspection_plans WHERE plan_code = 'KP2026-002');

INSERT INTO inspection_plans (plan_code, title, period_type, inspection_type, start_date, end_date, description, approval_status, created_by, approved_by, decided_at)
SELECT 'KP2026-003', 'Kế hoạch kiểm tra định kỳ năm 2026', 'NAM', 'ĐỊNH KỲ',
       '2026-01-01', '2026-12-31', 'Kiểm tra định kỳ toàn diện năm 2026', 'DRAFT',
       (SELECT id FROM users WHERE username = 'inspector_demo'),
       NULL, NULL
WHERE NOT EXISTS (SELECT 1 FROM inspection_plans WHERE plan_code = 'KP2026-003');

-- ----------------------------------------------------------------------------
-- 4. inspection_plan_items (depends: inspection_plans, facilities)
--    Unique: uq_inspection_plan_items_item_code (item_code).
--    CHECK: execution_status IN ('PENDING','IN_PROGRESS','COMPLETED')
-- ----------------------------------------------------------------------------

INSERT INTO inspection_plan_items (inspection_plan_id, facility_id, item_code, scheduled_date, time_slot, content_note, has_schedule_conflict, execution_status)
SELECT p.id, f.id, 'ITEM-001', '2026-10-15', 'Sáng', 'Kiểm tra định kỳ cơ sở F001', FALSE, 'COMPLETED'
FROM inspection_plans p, facilities f
WHERE p.plan_code = 'KP2026-001' AND f.facility_code = 'F001'
  AND NOT EXISTS (SELECT 1 FROM inspection_plan_items WHERE item_code = 'ITEM-001');

INSERT INTO inspection_plan_items (inspection_plan_id, facility_id, item_code, scheduled_date, time_slot, content_note, has_schedule_conflict, execution_status)
SELECT p.id, f.id, 'ITEM-002', '2026-10-20', 'Chiều', 'Kiểm tra định kỳ cơ sở F002', FALSE, 'COMPLETED'
FROM inspection_plans p, facilities f
WHERE p.plan_code = 'KP2026-001' AND f.facility_code = 'F002'
  AND NOT EXISTS (SELECT 1 FROM inspection_plan_items WHERE item_code = 'ITEM-002');

INSERT INTO inspection_plan_items (inspection_plan_id, facility_id, item_code, scheduled_date, time_slot, content_note, has_schedule_conflict, execution_status)
SELECT p.id, f.id, 'ITEM-003', '2026-11-10', 'Sáng', 'Kiểm tra đột xuất cơ sở F003', FALSE, 'PENDING'
FROM inspection_plans p, facilities f
WHERE p.plan_code = 'KP2026-002' AND f.facility_code = 'F003'
  AND NOT EXISTS (SELECT 1 FROM inspection_plan_items WHERE item_code = 'ITEM-003');

INSERT INTO inspection_plan_items (inspection_plan_id, facility_id, item_code, scheduled_date, time_slot, content_note, has_schedule_conflict, execution_status)
SELECT p.id, f.id, 'ITEM-004', '2026-11-15', 'Chiều', 'Kiểm tra đột xuất cơ sở F004', TRUE, 'PENDING'
FROM inspection_plans p, facilities f
WHERE p.plan_code = 'KP2026-002' AND f.facility_code = 'F004'
  AND NOT EXISTS (SELECT 1 FROM inspection_plan_items WHERE item_code = 'ITEM-004');

-- ----------------------------------------------------------------------------
-- 5. inspection_team_members (depends: inspection_plan_items, users)
--    Unique: không có. Dùng WHERE NOT EXISTS trên (plan_item_id, inspector_id).
--    CHECK: team_role IN ('LEADER','MEMBER')
-- ----------------------------------------------------------------------------

INSERT INTO inspection_team_members (plan_item_id, inspector_id, team_role)
SELECT i.id, u.id, 'LEADER'
FROM inspection_plan_items i, users u
WHERE i.item_code = 'ITEM-001' AND u.username = 'leader_demo'
  AND NOT EXISTS (
    SELECT 1 FROM inspection_team_members itm
    WHERE itm.plan_item_id = i.id AND itm.inspector_id = u.id
  );

INSERT INTO inspection_team_members (plan_item_id, inspector_id, team_role)
SELECT i.id, u.id, 'MEMBER'
FROM inspection_plan_items i, users u
WHERE i.item_code = 'ITEM-001' AND u.username = 'inspector_demo'
  AND NOT EXISTS (
    SELECT 1 FROM inspection_team_members itm
    WHERE itm.plan_item_id = i.id AND itm.inspector_id = u.id
  );

INSERT INTO inspection_team_members (plan_item_id, inspector_id, team_role)
SELECT i.id, u.id, 'LEADER'
FROM inspection_plan_items i, users u
WHERE i.item_code = 'ITEM-002' AND u.username = 'leader_demo'
  AND NOT EXISTS (
    SELECT 1 FROM inspection_team_members itm
    WHERE itm.plan_item_id = i.id AND itm.inspector_id = u.id
  );

INSERT INTO inspection_team_members (plan_item_id, inspector_id, team_role)
SELECT i.id, u.id, 'MEMBER'
FROM inspection_plan_items i, users u
WHERE i.item_code = 'ITEM-003' AND u.username = 'inspector_demo'
  AND NOT EXISTS (
    SELECT 1 FROM inspection_team_members itm
    WHERE itm.plan_item_id = i.id AND itm.inspector_id = u.id
  );

-- ----------------------------------------------------------------------------
-- 6. inspection_records (depends: inspection_plan_items, facilities, checklist_templates, users)
--    Unique: uq_inspection_records_record_code (record_code), uq_client_sync_id, uq_qr_code_value
--    CHECK: field_incident_type IN ('NONE','NAME_CHANGED','ABSENT_OR_NONCOMPLIANT')
--           sync_status IN ('SYNCED','PENDING_SYNC','SYNC_FAILED')
-- ----------------------------------------------------------------------------

INSERT INTO inspection_records (record_code, client_sync_id, plan_item_id, facility_id, template_id, inspector_id, inspected_at, actual_facility_name, field_incident_type, reinspection_requested, conclusion_summary, qr_code_value, pdf_file_path, document_sha256, sync_status)
SELECT 'PB2026-001', 'SYNC-001', i.id, f.id, ct.id, u.id, '2026-10-15 09:00:00+07',
       NULL, 'NONE', FALSE, 'Cơ sở đảm bảo an toàn PCCC, các thiết bị hoạt động tốt.',
       'QR-2026-001', '/pdfs/pb2026-001.pdf', 'a1b2c3d4e5f6...', 'SYNCED'
FROM inspection_plan_items i, facilities f, checklist_templates ct, users u
WHERE i.item_code = 'ITEM-001' AND f.facility_code = 'F001'
  AND ct.version_label = 'v1.0' AND u.username = 'inspector_demo'
  AND NOT EXISTS (SELECT 1 FROM inspection_records WHERE record_code = 'PB2026-001');

INSERT INTO inspection_records (record_code, client_sync_id, plan_item_id, facility_id, template_id, inspector_id, inspected_at, actual_facility_name, field_incident_type, reinspection_requested, conclusion_summary, qr_code_value, pdf_file_path, document_sha256, sync_status)
SELECT 'PB2026-002', 'SYNC-002', i.id, f.id, ct.id, u.id, '2026-10-20 14:30:00+07',
       NULL, 'NAME_CHANGED', TRUE, 'Cơ sở đã đổi tên, cần cập nhật hồ sơ pháp lý.',
       'QR-2026-002', '/pdfs/pb2026-002.pdf', 'f7e6d5c4b3a2...', 'SYNCED'
FROM inspection_plan_items i, facilities f, checklist_templates ct, users u
WHERE i.item_code = 'ITEM-002' AND f.facility_code = 'F002'
  AND ct.version_label = 'v1.0' AND u.username = 'inspector_demo'
  AND NOT EXISTS (SELECT 1 FROM inspection_records WHERE record_code = 'PB2026-002');

INSERT INTO inspection_records (record_code, client_sync_id, plan_item_id, facility_id, template_id, inspector_id, inspected_at, actual_facility_name, field_incident_type, reinspection_requested, conclusion_summary, qr_code_value, pdf_file_path, document_sha256, sync_status)
SELECT 'PB2026-003', 'SYNC-003', i.id, f.id, ct.id, u.id, '2026-11-10 08:00:00+07',
       NULL, 'ABSENT_OR_NONCOMPLIANT', TRUE, 'Cơ sở không hợp tác, vắng mặt khi kiểm tra.',
       'QR-2026-003', '/pdfs/pb2026-003.pdf', '9z8y7x6w5v4u...', 'PENDING_SYNC'
FROM inspection_plan_items i, facilities f, checklist_templates ct, users u
WHERE i.item_code = 'ITEM-003' AND f.facility_code = 'F003'
  AND ct.version_label = 'v1.0' AND u.username = 'inspector_demo'
  AND NOT EXISTS (SELECT 1 FROM inspection_records WHERE record_code = 'PB2026-003');

-- ----------------------------------------------------------------------------
-- 7. inspection_criterion_results (depends: inspection_records, checklist_criteria)
--    Unique: không có. Dùng WHERE NOT EXISTS trên (inspection_record_id, criterion_id).
--    CHECK: evaluation_result IN ('PASS','FAIL','NOT_APPLICABLE')
-- ----------------------------------------------------------------------------

-- PB2026-001: kết quả cho 6 tiêu chí đầu (Hồ sơ pháp lý) - PASS tất cả
INSERT INTO inspection_criterion_results (inspection_record_id, criterion_id, evaluation_result, answer_value, note)
SELECT r.id, c.id, 'PASS', 'Đã có giấy phép', 'Đủ văn kiện'
FROM inspection_records r, checklist_criteria c
WHERE r.record_code = 'PB2026-001' AND c.sort_order BETWEEN 1 AND 6
  AND NOT EXISTS (
    SELECT 1 FROM inspection_criterion_results icr
    WHERE icr.inspection_record_id = r.id AND icr.criterion_id = c.id
  );

-- PB2026-002: kết quả cho tiêu chí 7-12 (Giao thông và nguồn nước) - mix PASS/FAIL
INSERT INTO inspection_criterion_results (inspection_record_id, criterion_id, evaluation_result, answer_value, note)
SELECT r.id, c.id,
       CASE WHEN c.sort_order IN (7, 8, 9) THEN 'PASS' ELSE 'FAIL' END,
       CASE WHEN c.sort_order IN (7, 8, 9) then 'Đủ' ELSE 'Thiếu' END,
       'Cần hoàn thiện'
FROM inspection_records r, checklist_criteria c
WHERE r.record_code = 'PB2026-002' AND c.sort_order BETWEEN 7 AND 12
  AND NOT EXISTS (
    SELECT 1 FROM inspection_criterion_results icr
    WHERE icr.inspection_record_id = r.id AND icr.criterion_id = c.id
  );

-- PB2026-003: kết quả cho tiêu chí 13-18 (Hệ thống kỹ thuật) - mix
INSERT INTO inspection_criterion_results (inspection_record_id, criterion_id, evaluation_result, answer_value, note)
SELECT r.id, c.id,
       CASE WHEN c.sort_order IN (13, 14, 15) THEN 'PASS' WHEN c.sort_order = 16 THEN 'FAIL' ELSE 'NOT_APPLICABLE' END,
       CASE WHEN c.sort_order IN (13, 14, 15) THEN 'Đủ' WHEN c.sort_order = 16 THEN 'Thiếu' ELSE 'Không áp dụng' END,
       'Cần khắc phục'
FROM inspection_records r, checklist_criteria c
WHERE r.record_code = 'PB2026-003' AND c.sort_order BETWEEN 13 AND 18
  AND NOT EXISTS (
    SELECT 1 FROM inspection_criterion_results icr
    WHERE icr.inspection_record_id = r.id AND icr.criterion_id = c.id
  );

-- ----------------------------------------------------------------------------
-- 8. inspection_signatures (depends: inspection_records)
--    Unique: không có. Dùng WHERE NOT EXISTS trên (inspection_record_id, signer_role_label).
--    CHECK: signature_type IN ('HANDWRITTEN_TABLET','DIGITAL_SIGNATURE')
-- ----------------------------------------------------------------------------

INSERT INTO inspection_signatures (inspection_record_id, signer_role_label, signer_name, signature_type, signature_file_path, signed_at)
SELECT r.id, 'Cán bộ kiểm tra', 'Cán bộ kiểm tra Quận 1', 'HANDWRITTEN_TABLET', '/signs/sig_pb2026-001_inspector.png', '2026-10-15 11:00:00+07'
FROM inspection_records r
WHERE r.record_code = 'PB2026-001'
  AND NOT EXISTS (
    SELECT 1 FROM inspection_signatures isg
    WHERE isg.inspection_record_id = r.id AND isg.signer_role_label = 'Cán bộ kiểm tra'
  );

INSERT INTO inspection_signatures (inspection_record_id, signer_role_label, signer_name, signature_type, signature_file_path, signed_at)
SELECT r.id, 'Đại diện cơ sở', 'Nguyễn Văn An', 'HANDWRITTEN_TABLET', '/signs/sig_pb2026-001_facility.png', '2026-10-15 11:15:00+07'
FROM inspection_records r
WHERE r.record_code = 'PB2026-001'
  AND NOT EXISTS (
    SELECT 1 FROM inspection_signatures isg
    WHERE isg.inspection_record_id = r.id AND isg.signer_role_label = 'Đại diện cơ sở'
  );

INSERT INTO inspection_signatures (inspection_record_id, signer_role_label, signer_name, signature_type, signature_file_path, signed_at)
SELECT r.id, 'Cán bộ kiểm tra', 'Cán bộ kiểm tra Quận 1', 'HANDWRITTEN_TABLET', '/signs/sig_pb2026-002_inspector.png', '2026-10-20 16:00:00+07'
FROM inspection_records r
WHERE r.record_code = 'PB2026-002'
  AND NOT EXISTS (
    SELECT 1 FROM inspection_signatures isg
    WHERE isg.inspection_record_id = r.id AND isg.signer_role_label = 'Cán bộ kiểm tra'
  );

-- ----------------------------------------------------------------------------
-- 9. violations (depends: facilities, inspection_records, violation_levels)
--    Unique: không có. Dùng WHERE NOT EXISTS trên (facility_id, violation_behavior).
--    CHECK: violation_status IN ('OPEN','OVERDUE','RESOLVED')
-- ----------------------------------------------------------------------------

INSERT INTO violations (facility_id, inspection_record_id, violation_level_id, violation_behavior, legal_clause, remediation_measure, remediation_deadline, violation_status, resolved_at)
SELECT f.id, r.id, vl.id, 'Hống nước chữa cháy không đủ áp suất',
       'Điều 14 Nghị định 136/2020/NĐ-CP', 'Sửa chữa và kiểm tra lại hệ thống hống nước',
       '2026-12-15', 'OPEN', NULL
FROM facilities f, inspection_records r, violation_levels vl
WHERE f.facility_code = 'F002' AND r.record_code = 'PB2026-002' AND vl.code = 'CAP_DO_TRUNG_BINH'
  AND NOT EXISTS (
    SELECT 1 FROM violations v
    WHERE v.facility_id = f.id AND v.violation_behavior = 'Hống nước chữa cháy không đủ áp suất'
  );

INSERT INTO violations (facility_id, inspection_record_id, violation_level_id, violation_behavior, legal_clause, remediation_measure, remediation_deadline, violation_status, resolved_at)
SELECT f.id, r.id, vl.id, 'Thang thoát hiểm bị tắc nhẹn bởi hàng hóa',
       'Điều 16 Nghị định 136/2020/NĐ-CP', 'Dọn dẹp lối thoát nạn, giữ khoảng trống',
       '2026-11-25', 'RESOLVED', '2026-11-20 10:00:00+07'
FROM facilities f, inspection_records r, violation_levels vl
WHERE f.facility_code = 'F003' AND r.record_code = 'PB2026-003' AND vl.code = 'CAP_DO_NHE'
  AND NOT EXISTS (
    SELECT 1 FROM violations v
    WHERE v.facility_id = f.id AND v.violation_behavior = 'Thang thoát hiểm bị tắc nhẹn bởi hàng hóa'
  );

-- ----------------------------------------------------------------------------
-- 10. reinspection_records (depends: violations, users)
--     Unique: không có. Dùng WHERE NOT EXISTS trên (violation_id, reinspected_at).
--     CHECK: reinspection_outcome IN ('COMPLIANT','NON_COMPLIANT_SANCTION_PROPOSED')
-- ----------------------------------------------------------------------------

INSERT INTO reinspection_records (violation_id, inspector_id, reinspected_at, reinspection_outcome, notes)
SELECT v.id, u.id, '2026-11-20 09:00:00+07', 'COMPLIANT', 'Đã dọn dẹp lối thoát nạn, giữ khoảng trống an toàn.'
FROM violations v, users u
WHERE v.violation_behavior = 'Thang thoát hiểm bị tắc nhẹn bởi hàng hóa' AND u.username = 'inspector_demo'
  AND NOT EXISTS (
    SELECT 1 FROM reinspection_records rr
    WHERE rr.violation_id = v.id AND rr.reinspected_at = '2026-11-20 09:00:00+07'::timestamptz
  );

-- ----------------------------------------------------------------------------
-- 11. evidence_photos (depends: inspection_records, violations, reinspection_records, users)
--     Unique: không có. Dùng WHERE NOT EXISTS trên (file_path).
--     CHECK: latitude BETWEEN -90 AND 90, longitude BETWEEN -180 AND 180
-- ----------------------------------------------------------------------------

INSERT INTO evidence_photos (inspection_record_id, violation_id, reinspection_record_id, file_path, file_size_bytes, captured_at, latitude, longitude, uploaded_by)
SELECT r.id, NULL, NULL, '/evidence/pb2026-001-fire-extinguisher.jpg', 450000, '2026-10-15 09:30:00+07',
       10.7769000, 106.6982000, u.id
FROM inspection_records r, users u
WHERE r.record_code = 'PB2026-001' AND u.username = 'inspector_demo'
  AND NOT EXISTS (SELECT 1 FROM evidence_photos WHERE file_path = '/evidence/pb2026-001-fire-extinguisher.jpg');

INSERT INTO evidence_photos (inspection_record_id, violation_id, reinspection_record_id, file_path, file_size_bytes, captured_at, latitude, longitude, uploaded_by)
SELECT r.id, v.id, NULL, '/evidence/pb2026-002-hydrant-low-pressure.jpg', 620000, '2026-10-20 15:00:00+07',
       10.7795000, 106.7012000, u.id
FROM inspection_records r, violations v, users u
WHERE r.record_code = 'PB2026-002' AND v.violation_behavior = 'Hống nước chữa cháy không đủ áp suất' AND u.username = 'inspector_demo'
  AND NOT EXISTS (SELECT 1 FROM evidence_photos WHERE file_path = '/evidence/pb2026-002-hydrant-low-pressure.jpg');

INSERT INTO evidence_photos (inspection_record_id, violation_id, reinspection_record_id, file_path, file_size_bytes, captured_at, latitude, longitude, uploaded_by)
SELECT NULL, NULL, rr.id, '/evidence/rr-escaped-route-cleared.jpg', 380000, '2026-11-20 09:30:00+07',
       10.7913000, 106.7234000, u.id
FROM reinspection_records rr, users u
WHERE rr.notes = 'Đã dọn dẹp lối thoát nạn, giữ khoảng trống an toàn.' AND u.username = 'inspector_demo'
  AND NOT EXISTS (SELECT 1 FROM evidence_photos WHERE file_path = '/evidence/rr-escaped-route-cleared.jpg');

-- ----------------------------------------------------------------------------
-- 12. audit_logs (depends: users)
--     Unique: không có. Dùng WHERE NOT EXISTS trên (action_type, target_entity, target_id, ip_address).
-- ----------------------------------------------------------------------------

INSERT INTO audit_logs (user_id, action_type, target_entity, target_id, ip_address, before_data, after_data, created_at)
SELECT u.id, 'CREATE', 'facilities', 'F001', '192.168.1.10', NULL, '{"facility_code":"F001","name":"Cơ sở A - Nhà sản xuất thực phẩm"}', '2026-09-01 08:00:00+07'
FROM users u
WHERE u.username = 'admin_demo'
  AND NOT EXISTS (
    SELECT 1 FROM audit_logs al
    WHERE al.action_type = 'CREATE' AND al.target_entity = 'facilities' AND al.target_id = 'F001' AND al.ip_address = '192.168.1.10'
  );

INSERT INTO audit_logs (user_id, action_type, target_entity, target_id, ip_address, before_data, after_data, created_at)
SELECT u.id, 'UPDATE', 'inspection_plans', 'KP2026-001', '192.168.1.20',
       '{"approval_status":"PENDING_APPROVAL"}', '{"approval_status":"APPROVED"}', '2026-09-25 14:00:00+07'
FROM users u
WHERE u.username = 'admin_demo'
  AND NOT EXISTS (
    SELECT 1 FROM audit_logs al
    WHERE al.action_type = 'UPDATE' AND al.target_entity = 'inspection_plans' AND al.target_id = 'KP2026-001' AND al.ip_address = '192.168.1.20'
  );

INSERT INTO audit_logs (user_id, action_type, target_entity, target_id, ip_address, before_data, after_data, created_at)
SELECT u.id, 'CREATE', 'violations', 'V-001', '192.168.1.30', NULL, '{"violation_behavior":"Hống nước chữa cháy không đủ áp suất"}', '2026-10-20 16:30:00+07'
FROM users u
WHERE u.username = 'inspector_demo'
  AND NOT EXISTS (
    SELECT 1 FROM audit_logs al
    WHERE al.action_type = 'CREATE' AND al.target_entity = 'violations' AND al.target_id = 'V-001' AND al.ip_address = '192.168.1.30'
  );

-- ----------------------------------------------------------------------------
-- 13. system_backups (depends: users)
--    Unique: uq_system_backups_file_name (file_name).
--    CHECK: backup_status IN ('IN_PROGRESS','COMPLETED','FAILED')
-- ----------------------------------------------------------------------------

INSERT INTO system_backups (file_name, file_path, file_size_bytes, backup_status, created_by, created_at)
SELECT 'backup_2026_10_01.sql', '/backups/backup_2026_10_01.sql', 10485760, 'COMPLETED',
       (SELECT id FROM users WHERE username = 'admin_demo'), '2026-10-01 02:00:00+07'
WHERE NOT EXISTS (SELECT 1 FROM system_backups WHERE file_name = 'backup_2026_10_01.sql');

INSERT INTO system_backups (file_name, file_path, file_size_bytes, backup_status, created_by, created_at)
SELECT 'backup_2026_11_01.sql', '/backups/backup_2026_11_01.sql', 12582912, 'COMPLETED',
       (SELECT id FROM users WHERE username = 'admin_demo'), '2026-11-01 02:00:00+07'
WHERE NOT EXISTS (SELECT 1 FROM system_backups WHERE file_name = 'backup_2026_11_01.sql');

-- ----------------------------------------------------------------------------
-- 14. system_settings (depends: users)
--    Unique: uq_system_settings_setting_key (setting_key).
-- ----------------------------------------------------------------------------

INSERT INTO system_settings (setting_key, setting_value, description, updated_by, updated_at)
SELECT 'inspection_cycle_months', '6', 'Chu kỳ kiểm tra định kỳ mặc định (tháng)',
       (SELECT id FROM users WHERE username = 'admin_demo'), '2026-09-01 08:00:00+07'
WHERE NOT EXISTS (SELECT 1 FROM system_settings WHERE setting_key = 'inspection_cycle_months');

INSERT INTO system_settings (setting_key, setting_value, description, updated_by, updated_at)
SELECT 'remediation_warning_days', '30', 'Số ngày cảnh báo trước khi hết hạn khắc phục',
       (SELECT id FROM users WHERE username = 'admin_demo'), '2026-09-01 08:00:00+07'
WHERE NOT EXISTS (SELECT 1 FROM system_settings WHERE setting_key = 'remediation_warning_days');

INSERT INTO system_settings (setting_key, setting_value, description, updated_by, updated_at)
SELECT 'max_photo_size_mb', '1', 'Kích thước tối đa ảnh minh chứng (MB)',
       (SELECT id FROM users WHERE username = 'admin_demo'), '2026-09-01 08:00:00+07'
WHERE NOT EXISTS (SELECT 1 FROM system_settings WHERE setting_key = 'max_photo_size_mb');

COMMENT ON TABLE facility_contacts IS 'Dữ liệu mẫu dev: người liên hệ tại các cơ sở.';
COMMENT ON TABLE hazard_assessments IS 'Dữ liệu mẫu dev: đánh giá nguy hiểm cháy nổ.';
COMMENT ON TABLE inspection_plans IS 'Dữ liệu mẫu dev: kế hoạch kiểm tra PCCC.';
COMMENT ON TABLE inspection_plan_items IS 'Dữ liệu mẫu dev: mục kiểm tra trong kế hoạch.';
COMMENT ON TABLE inspection_team_members IS 'Dữ liệu mẫu dev: thành viên đoàn kiểm tra.';
COMMENT ON TABLE inspection_records IS 'Dữ liệu mẫu dev: biên bản kiểm tra.';
COMMENT ON TABLE inspection_criterion_results IS 'Dữ liệu mẫu dev: kết quả từng tiêu chí.';
COMMENT ON TABLE inspection_signatures IS 'Dữ liệu mẫu dev: chữ ký trên biên bản.';
COMMENT ON TABLE violations IS 'Dữ liệu mẫu dev: hồ sơ vi phạm PCCC.';
COMMENT ON TABLE reinspection_records IS 'Dữ liệu mẫu dev: phúc tra vi phạm.';
COMMENT ON TABLE evidence_photos IS 'Dữ liệu mẫu dev: ảnh minh chứng.';
COMMENT ON TABLE audit_logs IS 'Dữ liệu mẫu dev: nhật ký hoạt động hệ thống.';
COMMENT ON TABLE system_backups IS 'Dữ liệu mẫu dev: bản sao lưu hệ thống.';
COMMENT ON TABLE system_settings IS 'Dữ liệu mẫu dev: cấu hình hệ thống.';

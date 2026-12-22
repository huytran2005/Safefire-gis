-- ============================================================================
-- V8: Seed checklist template và 24 tiêu chí (dựa trên URD & Features & Tech)
-- ============================================================================
-- LOẠI DỮ LIỆU: ĐỀ XUẤT (cần xác nhận nội dung chính thức từ đơn vị quản lý PCCC)
-- 4 nhóm theo URD FT-10: Hồ sơ pháp lý, Giao thông và nguồn nước, Hệ thống kỹ thuật, Lối thoát nạn
-- Mỗi nhóm 6 tiêu chí = tổng 24 tiêu chí
-- answer_type = 'TICK' (Đạt/Không đạt/Không áp dụng → PASS/FAIL/NOT_APPLICABLE)
-- ============================================================================

-- Bảng checklist_templates: unique uq_checklist_templates_version_label (version_label)

INSERT INTO checklist_templates (name, version_label, template_status, published_at)
SELECT 'Biểu mẫu kiểm tra an toàn PCCC 24 tiêu chí', 'v1.0', 'PUBLISHED', CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM checklist_templates WHERE version_label = 'v1.0');

-- Lấy template_id bằng subquery tra cứu version_label (không hardcode ID)
-- Dùng AND NOT EXISTS trong mệnh đề WHERE của SELECT (không hardcode ID)

-- ============================================================================
-- NHÓM 1: HỒ SỐ PHÁP LÝ (6 tiêu chí)
-- ============================================================================

INSERT INTO checklist_criteria (template_id, group_name, sort_order, criterion_title, answer_type, is_required, requires_photo, is_active)
SELECT ct.id, 'Hồ sơ pháp lý', 1,
       'Cơ sở có Giấy phép phòng cháy chữa cháy còn hiệu lực theo Nghị định 136/2020/NĐ-CP',
       'TICK', TRUE, FALSE, TRUE
FROM checklist_templates ct
WHERE ct.version_label = 'v1.0'
  AND NOT EXISTS (SELECT 1 FROM checklist_criteria WHERE template_id = ct.id AND sort_order = 1);

INSERT INTO checklist_criteria (template_id, group_name, sort_order, criterion_title, answer_type, is_required, requires_photo, is_active)
SELECT ct.id, 'Hồ sơ pháp lý', 2,
       'Hồ sơ PCCC của cơ sở được cập nhật định kỳ và lưu trữ đầy đủ',
       'TICK', TRUE, FALSE, TRUE
FROM checklist_templates ct
WHERE ct.version_label = 'v1.0'
  AND NOT EXISTS (SELECT 1 FROM checklist_criteria WHERE template_id = ct.id AND sort_order = 2);

INSERT INTO checklist_criteria (template_id, group_name, sort_order, criterion_title, answer_type, is_required, requires_photo, is_active)
SELECT ct.id, 'Hồ sơ pháp lý', 3,
       'Có biên bản kiểm tra PCCC lần trước và đã được存档',
       'TICK', TRUE, FALSE, TRUE
FROM checklist_templates ct
WHERE ct.version_label = 'v1.0'
  AND NOT EXISTS (SELECT 1 FROM checklist_criteria WHERE template_id = ct.id AND sort_order = 3);

INSERT INTO checklist_criteria (template_id, group_name, sort_order, criterion_title, answer_type, is_required, requires_photo, is_active)
SELECT ct.id, 'Hồ sơ pháp lý', 4,
       'Có Kế hoạch phòng cháy chữa cháy của cơ sở được ban hành',
       'TICK', TRUE, FALSE, TRUE
FROM checklist_templates ct
WHERE ct.version_label = 'v1.0'
  AND NOT EXISTS (SELECT 1 FROM checklist_criteria WHERE template_id = ct.id AND sort_order = 4);

INSERT INTO checklist_criteria (template_id, group_name, sort_order, criterion_title, answer_type, is_required, requires_photo, is_active)
SELECT ct.id, 'Hồ sơ pháp lý', 5,
       'Có danh sách nhân viên đã được đào tạo kiến thức phòng cháy chữa cháy',
       'TICK', TRUE, FALSE, TRUE
FROM checklist_templates ct
WHERE ct.version_label = 'v1.0'
  AND NOT EXISTS (SELECT 1 FROM checklist_criteria WHERE template_id = ct.id AND sort_order = 5);

INSERT INTO checklist_criteria (template_id, group_name, sort_order, criterion_title, answer_type, is_required, requires_photo, is_active)
SELECT ct.id, 'Hồ sơ pháp lý', 6,
       'Có biên bản hướng dẫn thoát nạn và chống cháy cho nhân viên',
       'TICK', TRUE, FALSE, TRUE
FROM checklist_templates ct
WHERE ct.version_label = 'v1.0'
  AND NOT EXISTS (SELECT 1 FROM checklist_criteria WHERE template_id = ct.id AND sort_order = 6);

-- ============================================================================
-- NHÓM 2: GIAO THÔNG VÀ NGUỒN NƯỚC (6 tiêu chí)
-- ============================================================================

INSERT INTO checklist_criteria (template_id, group_name, sort_order, criterion_title, answer_type, is_required, requires_photo, is_active)
SELECT ct.id, 'Giao thông và nguồn nước', 7,
       'Đường xe chữa cháy vào khu vực cơ sở không bị tắc nghẽn, chiều rộng đảm bảo quy định',
       'TICK', TRUE, TRUE, TRUE
FROM checklist_templates ct
WHERE ct.version_label = 'v1.0'
  AND NOT EXISTS (SELECT 1 FROM checklist_criteria WHERE template_id = ct.id AND sort_order = 7);

INSERT INTO checklist_criteria (template_id, group_name, sort_order, criterion_title, answer_type, is_required, requires_photo, is_active)
SELECT ct.id, 'Giao thông và nguồn nước', 8,
       'Có thông báo/cấm đỗ xe trên đường cứu hỏa, không gian lưu xe chữa cháy',
       'TICK', TRUE, TRUE, TRUE
FROM checklist_templates ct
WHERE ct.version_label = 'v1.0'
  AND NOT EXISTS (SELECT 1 FROM checklist_criteria WHERE template_id = ct.id AND sort_order = 8);

INSERT INTO checklist_criteria (template_id, group_name, sort_order, criterion_title, answer_type, is_required, requires_photo, is_active)
SELECT ct.id, 'Giao thông và nguồn nước', 9,
       'Nguồn nước chữa cháy (hạn nước, hồ chứa, ao nước) đủ và dễ tiếp cận',
       'TICK', TRUE, TRUE, TRUE
FROM checklist_templates ct
WHERE ct.version_label = 'v1.0'
  AND NOT EXISTS (SELECT 1 FROM checklist_criteria WHERE template_id = ct.id AND sort_order = 9);

INSERT INTO checklist_criteria (template_id, group_name, sort_order, criterion_title, answer_type, is_required, requires_photo, is_active)
SELECT ct.id, 'Giao thông và nguồn nước', 10,
       'Hạn nước chữa cháy được kiểm tra và vận hành tốt',
       'TICK', TRUE, TRUE, TRUE
FROM checklist_templates ct
WHERE ct.version_label = 'v1.0'
  AND NOT EXISTS (SELECT 1 FROM checklist_criteria WHERE template_id = ct.id AND sort_order = 10);

INSERT INTO checklist_criteria (template_id, group_name, sort_order, criterion_title, answer_type, is_required, requires_photo, is_active)
SELECT ct.id, 'Giao thông và nguồn nước', 11,
       'Máy bơm nước chữa cháy sẵn sàng sử dụng khi cần',
       'TICK', TRUE, TRUE, TRUE
FROM checklist_templates ct
WHERE ct.version_label = 'v1.0'
  AND NOT EXISTS (SELECT 1 FROM checklist_criteria WHERE template_id = ct.id AND sort_order = 11);

INSERT INTO checklist_criteria (template_id, group_name, sort_order, criterion_title, answer_type, is_required, requires_photo, is_active)
SELECT ct.id, 'Giao thông và nguồn nước', 12,
       'Khoảng cách từ cơ sở đến trạm PCCC / trụ nước gần nhất đảm bảo quy định',
       'TICK', TRUE, FALSE, TRUE
FROM checklist_templates ct
WHERE ct.version_label = 'v1.0'
  AND NOT EXISTS (SELECT 1 FROM checklist_criteria WHERE template_id = ct.id AND sort_order = 12);

-- ============================================================================
-- NHÓM 3: HỆ THỐNG KỸ THUẬT (6 tiêu chí)
-- ============================================================================

INSERT INTO checklist_criteria (template_id, group_name, sort_order, criterion_title, answer_type, is_required, requires_photo, is_active)
SELECT ct.id, 'Hệ thống kỹ thuật', 13,
       'Bình chữa cháy đủ số lượng, loại phù hợp và trong hạn sử dụng theo Thông tư 149/2020',
       'TICK', TRUE, TRUE, TRUE
FROM checklist_templates ct
WHERE ct.version_label = 'v1.0'
  AND NOT EXISTS (SELECT 1 FROM checklist_criteria WHERE template_id = ct.id AND sort_order = 13);

INSERT INTO checklist_criteria (template_id, group_name, sort_order, criterion_title, answer_type, is_required, requires_photo, is_active)
SELECT ct.id, 'Hệ thống kỹ thuật', 14,
       'Hệ thống phun nước tự động (sprinkler) lắp đặt và hoạt động bình thường',
       'TICK', TRUE, TRUE, TRUE
FROM checklist_templates ct
WHERE ct.version_label = 'v1.0'
  AND NOT EXISTS (SELECT 1 FROM checklist_criteria WHERE template_id = ct.id AND sort_order = 14);

INSERT INTO checklist_criteria (template_id, group_name, sort_order, criterion_title, answer_type, is_required, requires_photo, is_active)
SELECT ct.id, 'Hệ thống kỹ thuật', 15,
       'Hệ thống báo cháy tự động (khói, nhiệt) lắp đặt đúng vị trí và hoạt động',
       'TICK', TRUE, TRUE, TRUE
FROM checklist_templates ct
WHERE ct.version_label = 'v1.0'
  AND NOT EXISTS (SELECT 1 FROM checklist_criteria WHERE template_id = ct.id AND sort_order = 15);

INSERT INTO checklist_criteria (template_id, group_name, sort_order, criterion_title, answer_type, is_required, requires_photo, is_active)
SELECT ct.id, 'Hệ thống kỹ thuật', 16,
       'Hống nước chữa cháy đủ số lượng, không bị hỏng hóc, dễ tiếp cận',
       'TICK', TRUE, TRUE, TRUE
FROM checklist_templates ct
WHERE ct.version_label = 'v1.0'
  AND NOT EXISTS (SELECT 1 FROM checklist_criteria WHERE template_id = ct.id AND sort_order = 16);

INSERT INTO checklist_criteria (template_id, group_name, sort_order, criterion_title, answer_type, is_required, requires_photo, is_active)
SELECT ct.id, 'Hệ thống kỹ thuật', 17,
       'Máy bơm tăng áp chữa cháy hoạt động tốt, duy trì áp suất',
       'TICK', TRUE, TRUE, TRUE
FROM checklist_templates ct
WHERE ct.version_label = 'v1.0'
  AND NOT EXISTS (SELECT 1 FROM checklist_criteria WHERE template_id = ct.id AND sort_order = 17);

INSERT INTO checklist_criteria (template_id, group_name, sort_order, criterion_title, answer_type, is_required, requires_photo, is_active)
SELECT ct.id, 'Hệ thống kỹ thuật', 18,
       'Thiết bị báo cháy, cảm biến khói/nhiệt lắp đặt đúng vị trí quy định',
       'TICK', TRUE, TRUE, TRUE
FROM checklist_templates ct
WHERE ct.version_label = 'v1.0'
  AND NOT EXISTS (SELECT 1 FROM checklist_criteria WHERE template_id = ct.id AND sort_order = 18);

-- ============================================================================
-- NHÓM 4: LỐI THOÁT NẠN (6 tiêu chí)
-- ============================================================================

INSERT INTO checklist_criteria (template_id, group_name, sort_order, criterion_title, answer_type, is_required, requires_photo, is_active)
SELECT ct.id, 'Lối thoát nạn', 19,
       'Lối thoát nạn không bị tắc nghẽn, không dùng làm nơi lưu trữ hàng hóa',
       'TICK', TRUE, TRUE, TRUE
FROM checklist_templates ct
WHERE ct.version_label = 'v1.0'
  AND NOT EXISTS (SELECT 1 FROM checklist_criteria WHERE template_id = ct.id AND sort_order = 19);

INSERT INTO checklist_criteria (template_id, group_name, sort_order, criterion_title, answer_type, is_required, requires_photo, is_active)
SELECT ct.id, 'Lối thoát nạn', 20,
       'Có bảng tín hiệu lối thoát nạn sáng rõ, dễ nhìn từ mọi vị trí',
       'TICK', TRUE, TRUE, TRUE
FROM checklist_templates ct
WHERE ct.version_label = 'v1.0'
  AND NOT EXISTS (SELECT 1 FROM checklist_criteria WHERE template_id = ct.id AND sort_order = 20);

INSERT INTO checklist_criteria (template_id, group_name, sort_order, criterion_title, answer_type, is_required, requires_photo, is_active)
SELECT ct.id, 'Lối thoát nạn', 21,
       'Thang thoát hiểm đủ số lượng, kiểm tra định kỳ và hoạt động tốt',
       'TICK', TRUE, TRUE, TRUE
FROM checklist_templates ct
WHERE ct.version_label = 'v1.0'
  AND NOT EXISTS (SELECT 1 FROM checklist_criteria WHERE template_id = ct.id AND sort_order = 21);

INSERT INTO checklist_criteria (template_id, group_name, sort_order, criterion_title, answer_type, is_required, requires_photo, is_active)
SELECT ct.id, 'Lối thoát nạn', 22,
       'Cửa thoát nạn có thể mở từ bên trong không cần chìa khóa hoặc công cụ',
       'TICK', TRUE, TRUE, TRUE
FROM checklist_templates ct
WHERE ct.version_label = 'v1.0'
  AND NOT EXISTS (SELECT 1 FROM checklist_criteria WHERE template_id = ct.id AND sort_order = 22);

INSERT INTO checklist_criteria (template_id, group_name, sort_order, criterion_title, answer_type, is_required, requires_photo, is_active)
SELECT ct.id, 'Lối thoát nạn', 23,
       'Có hệ thống ánh sáng khẩn cấp trên lối thoát nạn',
       'TICK', TRUE, TRUE, TRUE
FROM checklist_templates ct
WHERE ct.version_label = 'v1.0'
  AND NOT EXISTS (SELECT 1 FROM checklist_criteria WHERE template_id = ct.id AND sort_order = 23);

INSERT INTO checklist_criteria (template_id, group_name, sort_order, criterion_title, answer_type, is_required, requires_photo, is_active)
SELECT ct.id, 'Lối thoát nạn', 24,
       'Có bản đồ sơ đồ thoát nạn lắp đặt tại các lối đi, sàn lầu',
       'TICK', TRUE, FALSE, TRUE
FROM checklist_templates ct
WHERE ct.version_label = 'v1.0'
  AND NOT EXISTS (SELECT 1 FROM checklist_criteria WHERE template_id = ct.id AND sort_order = 24);

COMMENT ON TABLE checklist_templates IS 'Dữ liệu mẫu dev: biểu mẫu kiểm tra PCCC 24 tiêu chí, phiên bản v1.0.';
COMMENT ON TABLE checklist_criteria IS 'Dữ liệu mẫu dev: 24 tiêu chí chia 4 nhóm theo URD FT-10. Nội dung cần được đơn vị PCCC xác nhận chính thức.';

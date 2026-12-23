-- ============================================================================
-- V6: Seed demo users và user_roles (chỉ dành cho phát triển)
-- ============================================================================
-- LOẠI DỮ LIỆU: TÀI KHOẢN DEVELOPMENT-ONLY, KHÔNG DÙNG CHO PRODUCTION
-- Mật khẩu chung: admin123@ (đã được băm BCrypt, không lưu plaintext)
-- Tương thích Spring Security BCryptPasswordEncoder (cost >= 10, prefix $2b$)
-- ============================================================================

-- Bảng users: unique uq_users_username (username), uq_users_email (email)
-- Không dùng ON CONFLICT đơn lẻ vì có 2 unique constraint.
-- Dùng WHERE NOT EXISTS kiểm tra cùng lúc username và email:
--   nếu username mới nhưng email đã tồn tại -> bỏ qua an toàn, không ghi đè.

INSERT INTO users (
  username, email, password_hash, full_name, phone, staff_code, rank_title,
  organization_id, assigned_area_id, account_status
)
SELECT
  'admin_demo',
  'admin@safefire.dev',
  '$2b$10$bpcFlMRUvZ9v4E/NQpks0.7aGv0bXVGXsSppU5vxQGH22uJJpGjdy',
  'Admin Hệ Thống',
  '0901234567',
  'ADM001',
  'Quản trị viên hệ thống',
  (SELECT id FROM organizations WHERE code = 'DOI_PCCC_QUAN1'),
  (SELECT id FROM administrative_units WHERE code = 'QUAN1'),
  'ACTIVE'
WHERE NOT EXISTS (
  SELECT 1 FROM users
  WHERE username = 'admin_demo' OR email = 'admin@safefire.dev'
);

INSERT INTO users (
  username, email, password_hash, full_name, phone, staff_code, rank_title,
  organization_id, assigned_area_id, account_status
)
SELECT
  'leader_demo',
  'leader@safefire.dev',
  '$2b$10$YShhCrqC0IPL9BTjAnpr8eZ.Z.stlCRxlX3n9sMt5QjmphByBpfA6',
  'Lãnh đạo Quận 1',
  '0901234568',
  'LDR001',
  'Lãnh đạo PCCC',
  (SELECT id FROM organizations WHERE code = 'DOI_PCCC_QUAN1'),
  (SELECT id FROM administrative_units WHERE code = 'QUAN1'),
  'ACTIVE'
WHERE NOT EXISTS (
  SELECT 1 FROM users
  WHERE username = 'leader_demo' OR email = 'leader@safefire.dev'
);

INSERT INTO users (
  username, email, password_hash, full_name, phone, staff_code, rank_title,
  organization_id, assigned_area_id, account_status
)
SELECT
  'inspector_demo',
  'inspector@safefire.dev',
  '$2b$10$dUaKNeDnDsOwVSdpOi/KJu5vmU3vbNgP94ymyeUS9GTSfItKvHeoq',
  'Cán bộ kiểm tra Quận 1',
  '0901234569',
  'INS001',
  'Cán bộ kiểm tra PCCC',
  (SELECT id FROM organizations WHERE code = 'DOI_PCCC_QUAN1'),
  (SELECT id FROM administrative_units WHERE code = 'QUAN1'),
  'ACTIVE'
WHERE NOT EXISTS (
  SELECT 1 FROM users
  WHERE username = 'inspector_demo' OR email = 'inspector@safefire.dev'
);

-- Bảng user_roles: composite primary key (user_id, role_id)
-- Tra cứu user bằng username, tra cứu role bằng roles.code (đã có trong V2)
-- ON CONFLICT (user_id, role_id) DO NOTHING chống duplicate khi chạy lại

INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u, roles r
WHERE u.username = 'admin_demo' AND r.code = 'ADMIN'
ON CONFLICT (user_id, role_id) DO NOTHING;

INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u, roles r
WHERE u.username = 'leader_demo' AND r.code = 'LEADER'
ON CONFLICT (user_id, role_id) DO NOTHING;

INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u, roles r
WHERE u.username = 'inspector_demo' AND r.code = 'INSPECTOR'
ON CONFLICT (user_id, role_id) DO NOTHING;

COMMENT ON TABLE users IS 'Dữ liệu mẫu dev: 3 tài khoản demo (admin_demo, leader_demo, inspector_demo), mật khẩu đã băm BCrypt — không dùng production.';
COMMENT ON TABLE user_roles IS 'Dữ liệu mẫu dev: gán vai trò cho 3 tài khoản demo.';

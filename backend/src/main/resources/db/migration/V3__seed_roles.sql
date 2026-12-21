-- Seed the three standard roles; safe to rerun.
INSERT INTO roles (code, name, description) VALUES
('ADMIN', 'Quản trị viên', 'Quản trị hệ thống, tài khoản, phân quyền, danh mục'),
('LEADER', 'Lãnh đạo', 'Phê duyệt kế hoạch kiểm tra, điều phối cán bộ'),
('INSPECTOR', 'Cán bộ kiểm tra', 'Lập kế hoạch, kiểm tra thực địa, lập biên bản')
ON CONFLICT (code) DO NOTHING;

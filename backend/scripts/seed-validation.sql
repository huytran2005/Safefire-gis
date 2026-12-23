-- ============================================================================
-- V9: Script validation dữ liệu seed (không phải Flyway migration)
-- Chạy bằng: psql -v ON_ERROR_STOP=1 -U safefire -d safefire_gis -f backend/scripts/seed-validation.sql
-- ============================================================================
-- Mục đích: Kiểm tra toàn bộ dữ liệu seed đã triển khai (V3, V4, V5 và V6/V7/V8 khi có).
-- Nếu có lỗi: RAISE EXCEPTION -> psql với ON_ERROR_STOP=1 trả exit code != 0.
-- Các hạng mục chưa sẵn sàng (chưa triển khai V6/V7/V8): hiển thị SKIP – NOT IMPLEMENTED.
-- ============================================================================

DO $$
DECLARE
    error_count integer := 0;
    skip_count integer := 0;
    v_count integer;
    v_text text;
BEGIN
    RAISE NOTICE '============================================================';
    RAISE NOTICE 'BAT DAU VALIDATION DU LIEU SEED';
    RAISE NOTICE '============================================================';

    ----------------------------------------------------------------------------
    -- 1. Kiểm tra vai trò ADMIN, LEADER, INSPECTOR tồn tại
    -- (Không bắt buộc tổng số role = 3; hệ thống có thể mở rộng)
    ----------------------------------------------------------------------------
    RAISE NOTICE '--- [1] Kiểm tra vai trò ADMIN, LEADER, INSPECTOR ---';

    FOR v_text IN SELECT code FROM unnest(ARRAY['ADMIN','LEADER','INSPECTOR']) AS code
    LOOP
        SELECT count(*) INTO v_count FROM roles WHERE code = v_text;
        IF v_count = 0 THEN
            RAISE NOTICE 'FAIL: Role % khong ton tai', v_text;
            error_count := error_count + 1;
        ELSE
            RAISE NOTICE 'PASS: Role % ton tai', v_text;
        END IF;
    END LOOP;

    ----------------------------------------------------------------------------
    -- 2. Kiểm tra demo users (chỉ khi V6 đã triển khai)
    ----------------------------------------------------------------------------
    RAISE NOTICE '--- [2] Kiểm tra tài khoản demo (V6) ---';

    -- Kiểm tra có bảng users và có dữ liệu không (đánh dấu V6 đã triển khai)
    SELECT count(*) INTO v_count FROM users;
    IF v_count > 0 THEN
        FOR v_text IN SELECT username FROM unnest(ARRAY['admin_demo','leader_demo','inspector_demo']) AS username
        LOOP
            SELECT count(*) INTO v_count FROM users WHERE username = v_text;
            IF v_count = 0 THEN
                RAISE NOTICE 'FAIL: Demo user % khong ton tai', v_text;
                error_count := error_count + 1;
            ELSE
                RAISE NOTICE 'PASS: Demo user % ton tai', v_text;
            END IF;
        END LOOP;

        -- Kiểm tra BCrypt format (chỉ khi có demo users)
        SELECT count(*) INTO v_count
        FROM users
        WHERE username IN ('admin_demo','leader_demo','inspector_demo')
          AND (password_hash NOT LIKE '$2a$%' AND password_hash NOT LIKE '$2b$%');
        IF v_count > 0 THEN
            RAISE NOTICE 'FAIL: Mat khau demo khong co dinh dang BCrypt ($2a$ hoac $2b$).';
            error_count := error_count + 1;
        ELSE
            RAISE NOTICE 'PASS: Mat khau demo co dinh dang BCrypt.';
        END IF;

        -- Kiểm tra user_roles liên kết đúng role (ADMIN/LEADER/INSPECTOR)
        SELECT count(*) INTO v_count
        FROM user_roles ur
        JOIN users u ON ur.user_id = u.id
        JOIN roles r ON ur.role_id = r.id
        WHERE u.username IN ('admin_demo','leader_demo','inspector_demo')
          AND r.code NOT IN ('ADMIN','LEADER','INSPECTOR');
        IF v_count > 0 THEN
            RAISE NOTICE 'FAIL: Co user_roles lien ket voi role khong hop le.';
            error_count := error_count + 1;
        ELSE
            RAISE NOTICE 'PASS: User_roles lien ket dung role (ADMIN/LEADER/INSPECTOR).';
        END IF;
    ELSE
        RAISE NOTICE 'SKIP – NOT IMPLEMENTED: Chua trien khai V6 (demo users), bo qua kiem tra tai khoan.';
        skip_count := skip_count + 1;
    END IF;

    ----------------------------------------------------------------------------
    -- 3. Kiểm tra FK orphan (không có record tham chiếu đến ID không tồn tại)
    ----------------------------------------------------------------------------
    RAISE NOTICE '--- [3] Kiểm tra khóa ngoại (FK orphan) ---';

    -- facilities -> facility_types
    SELECT count(*) INTO v_count
    FROM facilities f
    LEFT JOIN facility_types ft ON f.facility_type_id = ft.id
    WHERE ft.id IS NULL;
    IF v_count > 0 THEN
        RAISE NOTICE 'FAIL: facilities co % record tham chiếu facility_type_id khong ton tai', v_count;
        error_count := error_count + 1;
    ELSE
        RAISE NOTICE 'PASS: facilities -> facility_types khong co FK orphan.';
    END IF;

    -- facilities -> administrative_units
    SELECT count(*) INTO v_count
    FROM facilities f
    LEFT JOIN administrative_units au ON f.administrative_unit_id = au.id
    WHERE au.id IS NULL;
    IF v_count > 0 THEN
        RAISE NOTICE 'FAIL: facilities co % record tham chiếu administrative_unit_id khong ton tai', v_count;
        error_count := error_count + 1;
    ELSE
        RAISE NOTICE 'PASS: facilities -> administrative_units khong co FK orphan.';
    END IF;

    -- facilities -> organizations
    SELECT count(*) INTO v_count
    FROM facilities f
    LEFT JOIN organizations o ON f.organization_id = o.id
    WHERE f.organization_id IS NOT NULL AND o.id IS NULL;
    IF v_count > 0 THEN
        RAISE NOTICE 'FAIL: facilities co % record tham chiếu organization_id khong ton tai', v_count;
        error_count := error_count + 1;
    ELSE
        RAISE NOTICE 'PASS: facilities -> organizations khong co FK orphan.';
    END IF;

    -- facility_equipments -> facilities
    SELECT count(*) INTO v_count
    FROM facility_equipments fe
    LEFT JOIN facilities f ON fe.facility_id = f.id
    WHERE f.id IS NULL;
    IF v_count > 0 THEN
        RAISE NOTICE 'FAIL: facility_equipments co % record tham chiếu facility_id khong ton tai', v_count;
        error_count := error_count + 1;
    ELSE
        RAISE NOTICE 'PASS: facility_equipments -> facilities khong co FK orphan.';
    END IF;

    -- facility_equipments -> equipment_categories
    SELECT count(*) INTO v_count
    FROM facility_equipments fe
    LEFT JOIN equipment_categories ec ON fe.equipment_category_id = ec.id
    WHERE ec.id IS NULL;
    IF v_count > 0 THEN
        RAISE NOTICE 'FAIL: facility_equipments co % record tham chiếu equipment_category_id khong ton tai', v_count;
        error_count := error_count + 1;
    ELSE
        RAISE NOTICE 'PASS: facility_equipments -> equipment_categories khong co FK orphan.';
    END IF;

    -- fire_infrastructure -> administrative_units
    SELECT count(*) INTO v_count
    FROM fire_infrastructure fi
    LEFT JOIN administrative_units au ON fi.administrative_unit_id = au.id
    WHERE fi.administrative_unit_id IS NOT NULL AND au.id IS NULL;
    IF v_count > 0 THEN
        RAISE NOTICE 'FAIL: fire_infrastructure co % record tham chiếu administrative_unit_id khong ton tai', v_count;
        error_count := error_count + 1;
    ELSE
        RAISE NOTICE 'PASS: fire_infrastructure -> administrative_units khong co FK orphan.';
    END IF;

    -- user_roles -> users
    SELECT count(*) INTO v_count
    FROM user_roles ur
    LEFT JOIN users u ON ur.user_id = u.id
    WHERE u.id IS NULL;
    IF v_count > 0 THEN
        RAISE NOTICE 'FAIL: user_roles co % record tham chiếu user_id khong ton tai', v_count;
        error_count := error_count + 1;
    ELSE
        RAISE NOTICE 'PASS: user_roles -> users khong co FK orphan.';
    END IF;

    -- user_roles -> roles
    SELECT count(*) INTO v_count
    FROM user_roles ur
    LEFT JOIN roles r ON ur.role_id = r.id
    WHERE r.id IS NULL;
    IF v_count > 0 THEN
        RAISE NOTICE 'FAIL: user_roles co % record tham chiếu role_id khong ton tai', v_count;
        error_count := error_count + 1;
    ELSE
        RAISE NOTICE 'PASS: user_roles -> roles khong co FK orphan.';
    END IF;

    -- role_permissions -> roles
    SELECT count(*) INTO v_count
    FROM role_permissions rp
    LEFT JOIN roles r ON rp.role_id = r.id
    WHERE r.id IS NULL;
    IF v_count > 0 THEN
        RAISE NOTICE 'FAIL: role_permissions co % record tham chiếu role_id khong ton tai', v_count;
        error_count := error_count + 1;
    ELSE
        RAISE NOTICE 'PASS: role_permissions -> roles khong co FK orphan.';
    END IF;

    -- role_permissions -> permissions
    SELECT count(*) INTO v_count
    FROM role_permissions rp
    LEFT JOIN permissions p ON rp.permission_id = p.id
    WHERE p.id IS NULL;
    IF v_count > 0 THEN
        RAISE NOTICE 'FAIL: role_permissions co % record tham chiếu permission_id khong ton tai', v_count;
        error_count := error_count + 1;
    ELSE
        RAISE NOTICE 'PASS: role_permissions -> permissions khong co FK orphan.';
    END IF;

    ----------------------------------------------------------------------------
    -- 4. Kiểm tra duplicate theo unique key
    ----------------------------------------------------------------------------
    RAISE NOTICE '--- [4] Kiểm tra bản ghi trùng lặp (unique key) ---';

    SELECT count(*) INTO v_count FROM (
        SELECT code, count(*) FROM administrative_units GROUP BY code HAVING count(*) > 1
    ) t;
    IF v_count > 0 THEN
        RAISE NOTICE 'FAIL: administrative_units co % code bi trung lap', v_count;
        error_count := error_count + 1;
    ELSE
        RAISE NOTICE 'PASS: administrative_units khong co code trung lap.';
    END IF;

    SELECT count(*) INTO v_count FROM (
        SELECT code, count(*) FROM organizations GROUP BY code HAVING count(*) > 1
    ) t;
    IF v_count > 0 THEN
        RAISE NOTICE 'FAIL: organizations co % code bi trung lap', v_count;
        error_count := error_count + 1;
    ELSE
        RAISE NOTICE 'PASS: organizations khong co code trung lap.';
    END IF;

    SELECT count(*) INTO v_count FROM (
        SELECT username, count(*) FROM users GROUP BY username HAVING count(*) > 1
    ) t;
    IF v_count > 0 THEN
        RAISE NOTICE 'FAIL: users co % username bi trung lap', v_count;
        error_count := error_count + 1;
    ELSE
        RAISE NOTICE 'PASS: users khong co username trung lap.';
    END IF;

    SELECT count(*) INTO v_count FROM (
        SELECT email, count(*) FROM users GROUP BY email HAVING count(*) > 1
    ) t;
    IF v_count > 0 THEN
        RAISE NOTICE 'FAIL: users co % email bi trung lap', v_count;
        error_count := error_count + 1;
    ELSE
        RAISE NOTICE 'PASS: users khong co email trung lap.';
    END IF;

    SELECT count(*) INTO v_count FROM (
        SELECT facility_code, count(*) FROM facilities GROUP BY facility_code HAVING count(*) > 1
    ) t;
    IF v_count > 0 THEN
        RAISE NOTICE 'FAIL: facilities co % facility_code bi trung lap', v_count;
        error_count := error_count + 1;
    ELSE
        RAISE NOTICE 'PASS: facilities khong co facility_code trung lap.';
    END IF;

    SELECT count(*) INTO v_count FROM (
        SELECT code, count(*) FROM fire_infrastructure GROUP BY code HAVING count(*) > 1
    ) t;
    IF v_count > 0 THEN
        RAISE NOTICE 'FAIL: fire_infrastructure co % code bi trung lap', v_count;
        error_count := error_count + 1;
    ELSE
        RAISE NOTICE 'PASS: fire_infrastructure khong co code trung lap.';
    END IF;

    SELECT count(*) INTO v_count FROM (
        SELECT role_id, permission_id, count(*) FROM role_permissions GROUP BY role_id, permission_id HAVING count(*) > 1
    ) t;
    IF v_count > 0 THEN
        RAISE NOTICE 'FAIL: role_permissions co % cap (role_id, permission_id) bi trung lap', v_count;
        error_count := error_count + 1;
    ELSE
        RAISE NOTICE 'PASS: role_permissions khong co cap (role_id, permission_id) trung lap.';
    END IF;

    SELECT count(*) INTO v_count FROM (
        SELECT user_id, role_id, count(*) FROM user_roles GROUP BY user_id, role_id HAVING count(*) > 1
    ) t;
    IF v_count > 0 THEN
        RAISE NOTICE 'FAIL: user_roles co % cap (user_id, role_id) bi trung lap', v_count;
        error_count := error_count + 1;
    ELSE
        RAISE NOTICE 'PASS: user_roles khong co cap (user_id, role_id) trung lap.';
    END IF;

    ----------------------------------------------------------------------------
    -- 5. Kiểm tra SRID 4326 cho geometry không NULL
    ----------------------------------------------------------------------------
    RAISE NOTICE '--- [5] Kiểm tra SRID 4326 cho PostGIS geometry ---';

    SELECT count(*) INTO v_count
    FROM facilities
    WHERE gps_point IS NOT NULL AND ST_SRID(gps_point) <> 4326;
    IF v_count > 0 THEN
        RAISE NOTICE 'FAIL: facilities co % ban ghi gps_point khong co SRID 4326', v_count;
        error_count := error_count + 1;
    ELSE
        RAISE NOTICE 'PASS: Tat ca gps_point co SRID 4326 (hoac NULL).';
    END IF;

    SELECT count(*) INTO v_count
    FROM fire_infrastructure
    WHERE geo_point IS NOT NULL AND ST_SRID(geo_point) <> 4326;
    IF v_count > 0 THEN
        RAISE NOTICE 'FAIL: fire_infrastructure co % ban ghi geo_point khong co SRID 4326', v_count;
        error_count := error_count + 1;
    ELSE
        RAISE NOTICE 'PASS: Tat ca geo_point co SRID 4326 (hoac NULL).';
    END IF;

    ----------------------------------------------------------------------------
    -- 6. Kiểm tra role_permissions (chỉ khi V7 đã triển khai)
    ----------------------------------------------------------------------------
    RAISE NOTICE '--- [6] Kiểm tra role_permissions (V7) ---';

    SELECT count(*) INTO v_count FROM permissions;
    IF v_count > 0 THEN
        -- Mỗi role có ít nhất 1 permission
        SELECT count(*) INTO v_count
        FROM roles r
        LEFT JOIN role_permissions rp ON r.id = rp.role_id
        WHERE rp.role_id IS NULL;
        IF v_count > 0 THEN
            RAISE NOTICE 'FAIL: Co % role khong co permission nao duoc cap.', v_count;
            error_count := error_count + 1;
        ELSE
            RAISE NOTICE 'PASS: Moi role co it nhat 1 permission.';
        END IF;

        -- Kiểm tra các cờ boolean trong role_permissions có giá trị hợp lệ (TRUE/FALSE, không NULL)
        -- (các cờ được định nghĩa NOT NULL DEFAULT FALSE trong DDL)
        SELECT count(*) INTO v_count
        FROM role_permissions
        WHERE can_view IS NULL OR can_create IS NULL OR can_update IS NULL
           OR can_delete IS NULL OR can_approve IS NULL OR can_export IS NULL;
        IF v_count > 0 THEN
            RAISE NOTICE 'FAIL: Co % ban ghi role_permissions co cot boolean NULL.', v_count;
            error_count := error_count + 1;
        ELSE
            RAISE NOTICE 'PASS: Tat ca cot boolean trong role_permissions co gia tri.';
        END IF;
    ELSE
        RAISE NOTICE 'SKIP – NOT IMPLEMENTED: Chua trien khai V7 (RBAC permissions), bo qua kiem tra role_permissions.';
        skip_count := skip_count + 1;
    END IF;

    ----------------------------------------------------------------------------
    -- 7. Kiểm tra checklist 24 criteria (chỉ khi V8 đã triển khai)
    ----------------------------------------------------------------------------
    RAISE NOTICE '--- [7] Kiểm tra checklist 24 tieu chi (V8) ---';

    SELECT count(*) INTO v_count FROM checklist_templates;
    IF v_count > 0 THEN
        SELECT count(*) INTO v_count
        FROM checklist_criteria cc
        JOIN checklist_templates ct ON cc.template_id = ct.id
        WHERE ct.version_label = 'v1.0';
        IF v_count = 24 THEN
            RAISE NOTICE 'PASS: Checklist co du 24 tieu chi cho template v1.0.';
        ELSIF v_count > 0 THEN
            RAISE NOTICE 'FAIL: Checklist co % tieu chi, phai du 24.', v_count;
            error_count := error_count + 1;
        ELSE
            RAISE NOTICE 'FAIL: Checklist khong co tieu chi nao cho template v1.0.';
            error_count := error_count + 1;
        END IF;

        -- Kiểm tra sort_order không trùng trong cùng template
        SELECT count(*) INTO v_count
        FROM (
            SELECT template_id, sort_order, count(*)
            FROM checklist_criteria
            GROUP BY template_id, sort_order
            HAVING count(*) > 1
        ) t;
        IF v_count > 0 THEN
            RAISE NOTICE 'FAIL: Co % cap (template_id, sort_order) bi trung lap.', v_count;
            error_count := error_count + 1;
        ELSE
            RAISE NOTICE 'PASS: sort_order khong trung lap trong cung template.';
        END IF;

        -- Kiểm tra answer_type hop le
        SELECT count(*) INTO v_count
        FROM checklist_criteria
        WHERE answer_type NOT IN ('TICK','TEXT','NUMBER');
        IF v_count > 0 THEN
            RAISE NOTICE 'FAIL: Co % tieu chi co answer_type khong hop le.', v_count;
            error_count := error_count + 1;
        ELSE
            RAISE NOTICE 'PASS: Tat ca answer_type hop le (TICK/TEXT/NUMBER).';
        END IF;
    ELSE
        RAISE NOTICE 'SKIP – NOT IMPLEMENTED: Chua trien khai V8 (checklist 24 tieu chi), bo qua kiem tra checklist.';
        skip_count := skip_count + 1;
    END IF;

    ----------------------------------------------------------------------------
    -- Kết quả tổng hợp
    ----------------------------------------------------------------------------
    RAISE NOTICE '============================================================';
    RAISE NOTICE 'KET QUU VALIDATION:';
    RAISE NOTICE '  - Loi: %', error_count;
    RAISE NOTICE '  - Bo qua (SKIP): %', skip_count;
    IF error_count > 0 THEN
        RAISE NOTICE '  - Trang thai: THAT BAI';
        RAISE EXCEPTION 'Seed validation THAT BAI voi % loi.', error_count;
    ELSE
        RAISE NOTICE '  - Trang thai: PASS';
        RAISE NOTICE 'Tat cac kiem tra da hoan thanh (cac hang da SKIP da duoc ghi ro).';
    END IF;
    RAISE NOTICE '============================================================';

END $$;

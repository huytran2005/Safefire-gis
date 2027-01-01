# Safefire GIS — Mobile Rules (`mobile/`)

Áp dụng cho mã nguồn Flutter tại `mobile/` (kế thừa rule từ `../AGENTS.md`).

## 1. Stack & Cấu hình hiện hành
- **Flutter** với **Dart SDK `^3.14.3`**, lint chuẩn `package:flutter_lints/flutter.yaml` (`analysis_options.yaml`).
- Package chính đang dùng trong `pubspec.yaml`: `material_ui`, `cupertino_icons`, `permission_handler`.
- Không tự ý thêm package bên thứ ba vào `pubspec.yaml` nếu tính năng có thể giải quyết sạch bằng SDK/package hiện có hoặc chưa được xác nhận.

## 2. Cấu trúc thư mục (`lib/`)
Tuân thủ kiến trúc feature-first kết hợp `core/`:
- `lib/core/`: hằng số (`constants/api_constants.dart`), điều hướng (`router/app_router.dart`), quyền thiết bị (`permissions/app_permissions.dart`), state dùng chung (`state/ui_state.dart`).
- `lib/features/<feature>/`: chia theo tầng `domain/` (model/entity thuần Dart) và `presentation/` (màn hình/widget).

## 3. Quy tắc viết code Mobile
- **Routing:** Mọi màn hình mới phải khai báo route constant và nhánh điều hướng trong `AppRouter.onGenerateRoute` (`lib/core/router/app_router.dart`), không hardcode `MaterialPageRoute` rải rác trừ khi điều hướng cục bộ có tham số đặc thù.
- **API Base URL:** Dùng `ApiConstants.baseUrl` (`String.fromEnvironment('API_BASE_URL', defaultValue: 'http://10.0.2.2:8080/api/v1')`) — không hardcode `localhost` hay IP cá nhân trong service/screen.
- **State & Permissions:**
  - Tái sử dụng `UiState<T>` (`initial`, `loading`, `success`, `failure`) cho trạng thái tải dữ liệu bất đồng bộ.
  - Xin quyền camera/vị trí qua `AppPermissions` và xử lý an toàn `MissingPluginException` / `UnimplementedError` để không crash trên desktop/widget test.
- **Code quality:** Tuân thủ `flutter_lints`, ưu tiên `const` constructor cho widget bất biến, đặt `key` cho widget public và tách widget lớn thành widget con dễ đọc.
- **Lưu ý Auth demo:** `AppRouter` hiện có `TODO(MOB-16)` hardcode đăng nhập `inspector_demo` — giữ nguyên ghi chú cho tới khi tích hợp API auth thật.

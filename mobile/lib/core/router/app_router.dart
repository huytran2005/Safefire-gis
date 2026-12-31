import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import '../../features/auth/presentation/login_screen.dart';
import '../../features/profile/presentation/profile_screen.dart';
import '../permissions/app_permissions.dart';

/// Khung điều hướng trung tâm của ứng dụng.
/// Khi thêm màn hình mới, khai báo hằng số route và bổ sung nhánh trong [onGenerateRoute].
abstract final class AppRouter {
  static const String login = '/login';
  static const String profile = '/profile';
  static const String initialRoute = login;

  static Route<dynamic> onGenerateRoute(RouteSettings settings) {
    switch (settings.name) {
      case login:
        return MaterialPageRoute<void>(
          builder: (_) => Builder(
            builder: (context) => LoginScreen(
              // TODO(MOB-16): HARDCODE - Thay bằng API đăng nhập thực tế khi tích hợp backend.
              onLogin: (username, password, _) async {
                final isDemoUser =
                    username == 'inspector_demo' ||
                    username == 'inspector@safefire.dev';
                if (!isDemoUser || password != 'admin123@') {
                  throw Exception('Invalid credentials');
                }
                WidgetsBinding.instance.addPostFrameCallback((_) async {
                  try {
                    await AppPermissions.requestCameraAndLocation();
                  } on MissingPluginException {
                    // Bỏ qua trên nền tảng không hỗ trợ plugin (vd: desktop/test).
                  } on UnimplementedError {
                    // Bỏ qua trên nền tảng chưa implement permission_handler.
                  }
                  if (context.mounted) {
                    Navigator.of(context).pushReplacementNamed(profile);
                  }
                });
                return 'demo-token';
              },
            ),
          ),
          settings: settings,
        );
      case profile:
        return MaterialPageRoute<void>(
          builder: (_) => const ProfileScreen(),
          settings: settings,
        );
      default:
        // Tạm thời quay về LoginScreen khi chưa có màn hình tương ứng / 404.
        return MaterialPageRoute<void>(
          builder: (_) => const LoginScreen(),
          settings: settings,
        );
    }
  }
}

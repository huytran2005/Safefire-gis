import 'package:material_ui/material_ui.dart';

import '../../features/auth/presentation/login_screen.dart';

/// Khung điều hướng trung tâm của ứng dụng.
/// Khi thêm màn hình mới, khai báo hằng số route và bổ sung nhánh trong [onGenerateRoute].
abstract final class AppRouter {
  static const String login = '/login';
  static const String initialRoute = login;

  static Route<dynamic> onGenerateRoute(RouteSettings settings) {
    switch (settings.name) {
      case login:
        return MaterialPageRoute<void>(
          builder: (_) => const LoginScreen(),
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

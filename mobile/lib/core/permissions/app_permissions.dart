import 'package:material_ui/material_ui.dart';
import 'package:permission_handler/permission_handler.dart';

/// Quản lý yêu cầu quyền Camera và GPS tập trung cho toàn ứng dụng.
abstract final class AppPermissions {
  static Future<bool> isCameraGranted() => Permission.camera.isGranted;

  static Future<bool> isLocationGranted() =>
      Permission.locationWhenInUse.isGranted;

  static Future<PermissionStatus> requestCamera() =>
      Permission.camera.request();

  static Future<PermissionStatus> requestLocation() =>
      Permission.locationWhenInUse.request();

  static Future<Map<Permission, PermissionStatus>> requestCameraAndLocation() =>
      [Permission.camera, Permission.locationWhenInUse].request();

  /// Xin quyền Camera; nếu bị từ chối vĩnh viễn thì hiện hộp thoại mở Cài đặt.
  static Future<bool> ensureCamera(BuildContext context) => _ensure(
        context,
        Permission.camera,
        title: 'Cần quyền Camera',
        message:
            'Vui lòng cấp quyền Camera trong Cài đặt để chụp ảnh kiểm tra và báo cáo PCCC.',
      );

  /// Xin quyền GPS; nếu bị từ chối vĩnh viễn thì hiện hộp thoại mở Cài đặt.
  static Future<bool> ensureLocation(BuildContext context) => _ensure(
        context,
        Permission.locationWhenInUse,
        title: 'Cần quyền GPS',
        message:
            'Vui lòng cấp quyền Vị trí trong Cài đặt để xác định tọa độ trên bản đồ.',
      );

  static Future<bool> _ensure(
    BuildContext context,
    Permission permission, {
    required String title,
    required String message,
  }) async {
    final status = await permission.request();
    if (status.isGranted) return true;

    if (status.isPermanentlyDenied && context.mounted) {
      final shouldOpen = await showDialog<bool>(
        context: context,
        builder: (dialogContext) => AlertDialog(
          title: Text(title),
          content: Text(message),
          actions: [
            TextButton(
              onPressed: () => Navigator.of(dialogContext).pop(false),
              child: const Text('Để sau'),
            ),
            FilledButton(
              onPressed: () => Navigator.of(dialogContext).pop(true),
              child: const Text('Mở cài đặt'),
            ),
          ],
        ),
      );
      if (shouldOpen == true) {
        await openAppSettings();
      }
    }
    return false;
  }
}

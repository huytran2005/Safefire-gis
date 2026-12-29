import 'package:material_ui/material_ui.dart';

import '../../../core/router/app_router.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({
    super.key,
    // TODO(MOB-16): HARDCODE - Thay bằng dữ liệu user & trạng thái sync thực tế.
    this.fullName = 'Nguyễn Văn A',
    this.staffCode = 'CB-PCCC-019',
    this.roleLabel = 'Cán bộ kiểm tra',
    this.unitName = 'Đội Cảnh sát PCCC & CNCH Quận 1',
    this.email = 'nguyenvana@pccc.gov.vn',
    this.phone = '0909 123 456',
    this.hasUnsyncedData = false,
    this.onSyncBeforeLogout,
    this.onLogout,
  });

  final String fullName;
  final String staffCode;
  final String roleLabel;
  final String unitName;
  final String email;
  final String phone;
  final bool hasUnsyncedData;
  final Future<void> Function()? onSyncBeforeLogout;
  final Future<void> Function()? onLogout;

  static const _blue = Color(0xFF2563EB);
  static const _textColor = Color(0xFF172033);
  static const _mutedColor = Color(0xFF64748B);
  static const _borderColor = Color(0xFFE2E8F0);
  static const _dangerColor = Color(0xFFDC2626);

  String get _initials {
    final parts = fullName.trim().split(RegExp(r'\s+'));
    if (parts.length >= 2) {
      return '${parts.first[0]}${parts.last[0]}'.toUpperCase();
    }
    return parts.first.isEmpty ? 'CB' : parts.first[0].toUpperCase();
  }

  Future<void> _handleLogoutTap(BuildContext context) async {
    if (!hasUnsyncedData) {
      await _performLogout(context);
      return;
    }

    final shouldLogout = await showDialog<bool>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        title: Row(
          children: [
            const Icon(Icons.warning_amber_rounded, color: Color(0xFFD97706)),
            const SizedBox(width: 8),
            const Expanded(
              child: Text(
                'Còn dữ liệu chưa đồng bộ',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
              ),
            ),
            IconButton(
              icon: const Icon(Icons.close, size: 20),
              onPressed: () => Navigator.of(dialogContext).pop(false),
            ),
          ],
        ),
        content: const Text(
          'Có dữ liệu kiểm tra chưa gửi lên máy chủ. Hãy đồng bộ trước khi đăng xuất để tránh mất dữ liệu.',
          style: TextStyle(fontSize: 13, color: _mutedColor),
        ),
        actions: [
          Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              FilledButton.icon(
                onPressed: () async {
                  // TODO(MOB-16): HARDCODE - Gắn luồng đồng bộ dữ liệu offline thực tế trước khi đăng xuất.
                  await onSyncBeforeLogout?.call();
                  if (dialogContext.mounted) {
                    Navigator.of(dialogContext).pop(false);
                  }
                },
                icon: const Icon(Icons.sync, size: 18),
                label: const Text('Đồng bộ trước khi đăng xuất'),
                style: FilledButton.styleFrom(backgroundColor: _blue),
              ),
              const SizedBox(height: 8),
              OutlinedButton(
                onPressed: () => Navigator.of(dialogContext).pop(true),
                child: const Text('Đăng xuất không đồng bộ'),
              ),
            ],
          ),
        ],
      ),
    );

    if (shouldLogout == true && context.mounted) {
      await _performLogout(context);
    }
  }

  Future<void> _performLogout(BuildContext context) async {
    // TODO(MOB-16): HARDCODE - Gắn API logout & xóa token/session lưu local.
    await onLogout?.call();
    if (!context.mounted) return;
    Navigator.of(context).pushNamedAndRemoveUntil(
      AppRouter.login,
      (route) => false,
    );
  }

  Widget _card({required Widget child}) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: _borderColor),
      ),
      child: child,
    );
  }

  Widget _infoRow(IconData icon, String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, size: 18, color: _mutedColor),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  label,
                  style: const TextStyle(fontSize: 11, color: _mutedColor),
                ),
                const SizedBox(height: 2),
                Text(
                  value,
                  style: const TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w500,
                    color: _textColor,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      appBar: AppBar(
        backgroundColor: Colors.white,
        surfaceTintColor: Colors.white,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: _textColor),
          onPressed: () => Navigator.of(context).maybePop(),
        ),
        title: const Text(
          'Hồ sơ & Bảo mật',
          style: TextStyle(
            fontSize: 16,
            fontWeight: FontWeight.w700,
            color: _textColor,
          ),
        ),
        bottom: const PreferredSize(
          preferredSize: Size.fromHeight(1),
          child: Divider(height: 1, color: _borderColor),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Header Avatar & Thông tin cơ bản
            _card(
              child: Row(
                children: [
                  CircleAvatar(
                    radius: 28,
                    backgroundColor: const Color(0xFFEFF6FF),
                    child: Text(
                      _initials,
                      style: const TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.w700,
                        color: _blue,
                      ),
                    ),
                  ),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          fullName,
                          style: const TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.w700,
                            color: _textColor,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Row(
                          children: [
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 8,
                                vertical: 2,
                              ),
                              decoration: BoxDecoration(
                                color: const Color(0xFFEFF6FF),
                                borderRadius: BorderRadius.circular(12),
                              ),
                              child: Text(
                                roleLabel,
                                style: const TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w600,
                                  color: _blue,
                                ),
                              ),
                            ),
                            const SizedBox(width: 8),
                            Text(
                              staffCode,
                              style: const TextStyle(
                                fontSize: 12,
                                color: _mutedColor,
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 12),

            // Card Thông tin cá nhân
            _card(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Thông tin cá nhân',
                    style: TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.w700,
                      color: _textColor,
                    ),
                  ),
                  const SizedBox(height: 6),
                  _infoRow(Icons.badge_outlined, 'Mã cán bộ', staffCode),
                  const Divider(height: 1, color: _borderColor),
                  _infoRow(
                    Icons.apartment_outlined,
                    'Đơn vị công tác',
                    unitName,
                  ),
                  const Divider(height: 1, color: _borderColor),
                  _infoRow(Icons.email_outlined, 'Email', email),
                  const Divider(height: 1, color: _borderColor),
                  _infoRow(Icons.phone_outlined, 'Số điện thoại', phone),
                ],
              ),
            ),
            const SizedBox(height: 12),

            // Card Đổi mật khẩu
            _card(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  const Text(
                    'Đổi mật khẩu đăng nhập',
                    style: TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.w700,
                      color: _textColor,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: const Color(0xFFF8FAFC),
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(color: _borderColor),
                    ),
                    child: const Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Icon(
                          Icons.info_outline,
                          size: 18,
                          color: _blue,
                        ),
                        SizedBox(width: 10),
                        Expanded(
                          child: Text(
                            'Vui lòng liên hệ Admin để được hỗ trợ đổi mật khẩu.',
                            style: TextStyle(
                              fontSize: 13,
                              height: 1.4,
                              color: _mutedColor,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 12),

            // Nút Đăng xuất
            SizedBox(
              height: 44,
              child: OutlinedButton.icon(
                onPressed: () => _handleLogoutTap(context),
                icon: const Icon(Icons.logout, size: 18),
                label: const Text(
                  'Đăng xuất',
                  style: TextStyle(fontWeight: FontWeight.w600),
                ),
                style: OutlinedButton.styleFrom(
                  foregroundColor: _dangerColor,
                  backgroundColor: Colors.white,
                  side: const BorderSide(color: Color(0xFFFECACA)),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(10),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
      // TODO(MOB-16): HARDCODE - BottomNavigationBar tĩnh, gắn onTap điều hướng khi hoàn thiện các màn khác.
      bottomNavigationBar: BottomNavigationBar(
        type: BottomNavigationBarType.fixed,
        currentIndex: 4,
        selectedItemColor: _blue,
        unselectedItemColor: _mutedColor,
        selectedFontSize: 11,
        unselectedFontSize: 11,
        items: const [
          BottomNavigationBarItem(icon: Icon(Icons.map_outlined), label: 'Bản đồ'),
          BottomNavigationBarItem(icon: Icon(Icons.apartment_outlined), label: 'Cơ sở'),
          BottomNavigationBarItem(icon: Icon(Icons.calendar_today_outlined), label: 'Lịch'),
          BottomNavigationBarItem(icon: Icon(Icons.warning_amber_outlined), label: 'Vi phạm'),
          BottomNavigationBarItem(icon: Icon(Icons.person_outline), label: 'Hồ sơ'),
        ],
      ),
    );
  }
}

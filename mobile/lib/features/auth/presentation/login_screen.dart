import 'package:flutter/widget_previews.dart';
import 'package:material_ui/material_ui.dart';
import 'package:safefire_mobile/core/state/ui_state.dart';

typedef LoginCallback = Future<String> Function(
  String username,
  String password,
  bool rememberMe,
);

class LoginScreen extends StatefulWidget {
  const LoginScreen({
    super.key,
    this.onLogin,
    this.initialState = const UiState.initial(),
  });

  /// Returns an access token on success and throws on failure.
  final LoginCallback? onLogin;
  final UiState<String> initialState;

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  static const _blue = Color(0xFF2563EB);
  static const _textColor = Color(0xFF172033);
  static const _mutedColor = Color(0xFF64748B);

  final _formKey = GlobalKey<FormState>();
  final _usernameController = TextEditingController();
  final _passwordController = TextEditingController();

  bool _showPassword = false;
  bool _rememberMe = false;
  late UiState<String> _loginState;

  @override
  void initState() {
    super.initState();
    _loginState = widget.initialState;
  }

  @override
  void dispose() {
    _usernameController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  Future<void> _login() async {
    if (_loginState.isLoading || !_formKey.currentState!.validate()) return;

    FocusScope.of(context).unfocus();
    final onLogin = widget.onLogin;
    if (onLogin == null) {
      setState(() {
        _loginState = const UiState.failure(
          'Chức năng đăng nhập chưa sẵn sàng. Vui lòng thử lại sau.',
        );
      });
      return;
    }

    setState(() => _loginState = const UiState.loading());
    try {
      final token = await onLogin(
        _usernameController.text.trim(),
        _passwordController.text,
        _rememberMe,
      );
      if (!mounted) return;
      if (token.trim().isEmpty) {
        throw const FormatException('Missing access token');
      }
      setState(() => _loginState = UiState.success(token));
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _loginState = const UiState.failure(
          'Đăng nhập không thành công. Vui lòng kiểm tra thông tin và thử lại.',
        );
      });
    }
  }

  void _clearResult(String value) {
    if (_loginState.isSuccess || _loginState.isFailure) {
      setState(() => _loginState = const UiState.initial());
    }
  }

  InputDecoration _decoration(String hint, {Widget? suffixIcon}) {
    return InputDecoration(
      hintText: hint,
      hintStyle: const TextStyle(fontSize: 13, color: _mutedColor),
      filled: true,
      fillColor: Colors.white,
      contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
      suffixIcon: suffixIcon,
      border: OutlineInputBorder(borderRadius: BorderRadius.circular(6)),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(6),
        borderSide: const BorderSide(color: Color(0xFFE2E8F0)),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(6),
        borderSide: const BorderSide(color: _blue, width: 1.5),
      ),
    );
  }

  Widget _label(String text) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 7),
      child: Text(
        text,
        style: const TextStyle(
          fontSize: 13,
          fontWeight: FontWeight.w500,
          color: _textColor,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Stack(
      fit: StackFit.expand,
      children: [
        _buildForm(),
        if (_loginState.isLoading) _buildLoadingOverlay(),
      ],
    );
  }

  Widget _buildLoadingOverlay() {
    return Positioned.fill(
      child: BlockSemantics(
        child: Stack(
          fit: StackFit.expand,
          children: [
            const ModalBarrier(dismissible: false, color: Color(0xCCFFFFFF)),
            Center(
              child: Semantics(
                liveRegion: true,
                child: const Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    SizedBox(
                      width: 32,
                      height: 32,
                      child: CircularProgressIndicator(
                        strokeWidth: 2.5,
                        color: _blue,
                      ),
                    ),
                    SizedBox(height: 16),
                    Text(
                      'Đang xác thực...',
                      style: TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w600,
                        color: _textColor,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildForm() {
    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      body: SafeArea(
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 430),
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: ColoredBox(
                color: Colors.white,
                child: CustomScrollView(
                  keyboardDismissBehavior:
                      ScrollViewKeyboardDismissBehavior.onDrag,
                  slivers: [
                    SliverFillRemaining(
                      hasScrollBody: false,
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const SizedBox(height: 64),

                            // Logo và tên hệ thống.
                            Row(
                              children: [
                                Container(
                                  width: 36,
                                  height: 36,
                                  alignment: Alignment.center,
                                  decoration: BoxDecoration(
                                    color: _blue,
                                    borderRadius: BorderRadius.circular(7),
                                  ),
                                  child: const Text(
                                    'P',
                                    style: TextStyle(
                                      color: Colors.white,
                                      fontSize: 23,
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 10),
                                const Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      'PCCC GTEL',
                                      style: TextStyle(
                                        fontSize: 15,
                                        fontWeight: FontWeight.w700,
                                        color: _textColor,
                                      ),
                                    ),
                                    Text(
                                      'HỆ THỐNG QUẢN LÝ PCCC',
                                      style: TextStyle(
                                        fontSize: 8,
                                        color: _textColor,
                                      ),
                                    ),
                                  ],
                                ),
                              ],
                            ),

                            const SizedBox(height: 28),
                            const Text(
                              'Đăng nhập',
                              style: TextStyle(
                                fontSize: 25,
                                fontWeight: FontWeight.w700,
                                color: _textColor,
                              ),
                            ),
                            const SizedBox(height: 6),
                            const Text(
                              'Đăng nhập để tiếp tục sử dụng hệ thống.',
                              style: TextStyle(
                                fontSize: 13,
                                color: _mutedColor,
                              ),
                            ),
                            const SizedBox(height: 22),

                            Form(
                              key: _formKey,
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  _label('Email / Tên đăng nhập'),
                                  TextFormField(
                                    controller: _usernameController,
                                    enabled: !_loginState.isLoading,
                                    onChanged: _clearResult,
                                    textInputAction: TextInputAction.next,
                                    autocorrect: false,
                                    style: const TextStyle(
                                      fontSize: 13,
                                      color: _textColor,
                                    ),
                                    decoration: _decoration(
                                      'Nhập email hoặc tên đăng nhập',
                                    ),
                                    validator: (value) {
                                      if (value == null ||
                                          value.trim().isEmpty) {
                                        return 'Vui lòng nhập tài khoản';
                                      }
                                      return null;
                                    },
                                  ),
                                  const SizedBox(height: 16),

                                  _label('Mật khẩu'),
                                  TextFormField(
                                    controller: _passwordController,
                                    enabled: !_loginState.isLoading,
                                    onChanged: _clearResult,
                                    obscureText: !_showPassword,
                                    enableSuggestions: false,
                                    autocorrect: false,
                                    textInputAction: TextInputAction.done,
                                    onFieldSubmitted: (_) => _login(),
                                    style: const TextStyle(
                                      fontSize: 13,
                                      color: _textColor,
                                    ),
                                    decoration: _decoration(
                                      'Nhập mật khẩu',
                                      suffixIcon: TextButton(
                                        onPressed: _loginState.isLoading
                                            ? null
                                            : () {
                                                setState(() {
                                                  _showPassword =
                                                      !_showPassword;
                                                });
                                              },
                                        style: TextButton.styleFrom(
                                          foregroundColor: _blue,
                                        ),
                                        child: Text(
                                          _showPassword ? 'Ẩn' : 'Hiện',
                                          style: const TextStyle(fontSize: 12),
                                        ),
                                      ),
                                    ),
                                    validator: (value) {
                                      if (value == null || value.isEmpty) {
                                        return 'Vui lòng nhập mật khẩu';
                                      }
                                      return null;
                                    },
                                  ),
                                  const SizedBox(height: 10),

                                  Row(
                                    children: [
                                      SizedBox(
                                        width: 24,
                                        height: 40,
                                        child: Checkbox(
                                          value: _rememberMe,
                                          activeColor: _blue,
                                          onChanged: _loginState.isLoading
                                              ? null
                                              : (value) {
                                                  setState(() {
                                                    _rememberMe =
                                                        value ?? false;
                                                  });
                                                },
                                        ),
                                      ),
                                      const SizedBox(width: 6),
                                      const Text(
                                        'Ghi nhớ',
                                        style: TextStyle(
                                          fontSize: 12,
                                          color: _mutedColor,
                                        ),
                                      ),
                                      const Spacer(),
                                      TextButton(
                                        onPressed: _loginState.isLoading
                                            ? null
                                            : () {
                                                // TODO: Mở màn hình quên mật khẩu.
                                              },
                                        style: TextButton.styleFrom(
                                          foregroundColor: _blue,
                                          padding: EdgeInsets.zero,
                                        ),
                                        child: const Text(
                                          'Quên mật khẩu?',
                                          style: TextStyle(fontSize: 12),
                                        ),
                                      ),
                                    ],
                                  ),
                                  const SizedBox(height: 12),

                                  SizedBox(
                                    width: double.infinity,
                                    height: 44,
                                    child: FilledButton(
                                      onPressed: _loginState.isLoading
                                          ? null
                                          : _login,
                                      style: FilledButton.styleFrom(
                                        backgroundColor: _blue,
                                        foregroundColor: Colors.white,
                                        disabledBackgroundColor: _blue,
                                        disabledForegroundColor: Colors.white,
                                        shape: RoundedRectangleBorder(
                                          borderRadius: BorderRadius.circular(
                                            6,
                                          ),
                                        ),
                                      ),
                                      child: const Text(
                                        'Đăng nhập',
                                        style: TextStyle(
                                          fontWeight: FontWeight.w600,
                                        ),
                                      ),
                                    ),
                                  ),
                                  if (_loginState.isFailure ||
                                      _loginState.isSuccess) ...[
                                    const SizedBox(height: 12),
                                    Semantics(
                                      liveRegion: true,
                                      child: Container(
                                        width: double.infinity,
                                        padding: const EdgeInsets.all(12),
                                        decoration: BoxDecoration(
                                          color: _loginState.isFailure
                                              ? const Color(0xFFFEF2F2)
                                              : const Color(0xFFF0FDF4),
                                          borderRadius: BorderRadius.circular(
                                            6,
                                          ),
                                        ),
                                        child: Text(
                                          _loginState.isFailure
                                              ? _loginState.errorMessage!
                                              : 'Đăng nhập thành công.',
                                          style: TextStyle(
                                            fontSize: 12,
                                            color: _loginState.isFailure
                                                ? const Color(0xFFB91C1C)
                                                : const Color(0xFF15803D),
                                          ),
                                        ),
                                      ),
                                    ),
                                  ],
                                ],
                              ),
                            ),

                            const SizedBox(height: 16),
                            const Text(
                              'Chưa có tài khoản?\n'
                              'Liên hệ Quản trị viên để được cấp quyền truy cập.',
                              style: TextStyle(
                                fontSize: 11,
                                height: 1.6,
                                color: _mutedColor,
                              ),
                            ),

                            const SizedBox(height: 40),
                            const Spacer(),

                            // Thông tin cuối màn hình.
                            const Text(
                              'Kết nối bảo mật • PCCC GTEL',
                              style: TextStyle(
                                fontSize: 10,
                                color: _mutedColor,
                              ),
                            ),
                            const SizedBox(height: 5),
                            const Text(
                              'Hệ thống quản lý cơ sở thuộc diện kiểm tra PCCC',
                              style: TextStyle(fontSize: 9, color: _mutedColor),
                            ),
                            const SizedBox(height: 12),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

@Preview(
  group: 'Auth / Login',
  name: 'Ban đầu · Bấm đăng nhập để thử thành công',
  size: Size(390, 844),
)
Widget loginScreenPreview() {
  return _loginPreview();
}

@Preview(group: 'Auth / Login', name: 'Đang loading', size: Size(390, 844))
Widget loginLoadingPreview() {
  return _loginPreview(initialState: const UiState.loading());
}

@Preview(
  group: 'Auth / Login',
  name: 'Thất bại · Có thể thử lại',
  size: Size(390, 844),
)
Widget loginFailurePreview() {
  return _loginPreview(
    initialState: const UiState.failure('Email hoặc mật khẩu không chính xác.'),
    onLogin: _previewLoginFailure,
  );
}

@Preview(group: 'Auth / Login', name: 'Thành công', size: Size(390, 844))
Widget loginSuccessPreview() {
  return _loginPreview(initialState: const UiState.success('preview-token'));
}

Widget _loginPreview({
  UiState<String> initialState = const UiState.initial(),
  LoginCallback onLogin = _previewLoginSuccess,
}) {
  return MaterialApp(
    debugShowCheckedModeBanner: false,
    theme: ThemeData(
      useMaterial3: true,
      colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF2563EB)),
    ),
    home: LoginScreen(initialState: initialState, onLogin: onLogin),
  );
}

// These callbacks are used only by Widget Preview, not by main.dart.
Future<String> _previewLoginSuccess(
  String username,
  String password,
  bool rememberMe,
) async {
  await Future<void>.delayed(const Duration(seconds: 1));
  return 'preview-token';
}

Future<String> _previewLoginFailure(
  String username,
  String password,
  bool rememberMe,
) async {
  await Future<void>.delayed(const Duration(seconds: 1));
  throw const FormatException('Preview login failure');
}

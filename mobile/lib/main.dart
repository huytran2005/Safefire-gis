
import 'package:material_ui/material_ui.dart';

import 'core/theme/app_theme.dart';
import 'features/map/screens/map_screen.dart';

void main() {
  runApp(const SafeFireApp());
}

class SafeFireApp extends StatelessWidget {
  const SafeFireApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'SafeFire GIS',
      theme: AppTheme.lightTheme,
      home: const MapScreen(),
    );
  }
}

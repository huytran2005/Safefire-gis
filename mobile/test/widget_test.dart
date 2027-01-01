import 'package:flutter_test/flutter_test.dart';
import 'package:safefire_mobile/main.dart';

void main() {
  testWidgets('SafeFireApp renders successfully', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(const SafeFireApp());

    expect(find.byType(SafeFireApp), findsOneWidget);
  });
}
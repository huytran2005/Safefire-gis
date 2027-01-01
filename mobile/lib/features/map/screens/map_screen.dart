import 'package:material_ui/material_ui.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:latlong2/latlong.dart';
import 'package:geolocator/geolocator.dart';
import 'package:url_launcher/url_launcher.dart';

import '../data/mock_map_data.dart';
import '../models/facility_model.dart';
import '../../../core/theme/app_theme.dart';

enum _GisPage { map, layers }

class MapScreen extends StatefulWidget {
  const MapScreen({super.key});

  @override
  State<MapScreen> createState() => _MapScreenState();
}

class _MapScreenState extends State<MapScreen> {
  final MapController _mapController = MapController();
  LatLng? _currentPosition;
  double _currentZoom = 11.5;
  final TextEditingController _searchController = TextEditingController();

  final List<FacilityModel> _facilities = MockMapData.facilities;

  FacilityModel? _selectedFacility;
  FacilityModel? _detailFacility;

  final Set<String> _selectedStatuses = {
    'DA_KIEM_TRA', 'CHUA_KIEM_TRA', 'QUA_HAN',
  };
  final Set<String> _draftStatuses = {
    'DA_KIEM_TRA', 'CHUA_KIEM_TRA', 'QUA_HAN',
  };

  bool _showFacilities = true;
  bool _showHydrants = true;
  bool _showRiskZones = true;
  bool _showSatellite = false;
  bool _locating = false;
  bool _showDetailPage = false;
  bool _showSearchResultsPage = false;
  bool _showLayersPage = false;
  String _submittedSearchQuery = '';

  static const Color _primary = AppTheme.primary;
  static const Color _ink = Color(0xFF183153);
  static const Color _muted = Color(0xFF6B7280);
  static const Color _line = Color(0xFFE5E7EB);
  static const Color _pageBg = AppTheme.background;

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Color _statusColor(String status) {
  switch (status) {
    case 'DA_KIEM_TRA':
      return AppTheme.success;
    case 'CHUA_KIEM_TRA':
      return AppTheme.warning;
    case 'QUA_HAN':
      return AppTheme.danger;
    default:
      return Colors.blueGrey;
  }
}

  String _statusLabel(String status) {
  switch (status) {
    case 'DA_KIEM_TRA':
      return 'Äáº¡t chuáº©n / An toÃ n';
    case 'CHUA_KIEM_TRA':
      return 'Cáº£nh bÃ¡o';
    case 'QUA_HAN':
      return 'Vi pháº¡m / Sá»± cá»‘';
    default:
      return 'ChÆ°a xÃ¡c Ä‘á»‹nh';
  }
}

  List<FacilityModel> get _visibleFacilities => _facilities
      .where((f) => _selectedStatuses.contains(f.status))
      .toList();

  // Chuáº©n hÃ³a dáº¥u tiáº¿ng Viá»‡t Ä‘á»ƒ ngÆ°á»i dÃ¹ng cÃ³ thá»ƒ gÃµ "An Phu" hoáº·c "An PhÃº".
  String _normalizeSearchText(String value) {
    const replacements = {
      'Ã ':'a','Ã¡':'a','áº¡':'a','áº£':'a','Ã£':'a','Ã¢':'a','áº§':'a','áº¥':'a','áº­':'a','áº©':'a','áº«':'a','Äƒ':'a','áº±':'a','áº¯':'a','áº·':'a','áº³':'a','áºµ':'a',
      'Ã¨':'e','Ã©':'e','áº¹':'e','áº»':'e','áº½':'e','Ãª':'e','á»':'e','áº¿':'e','á»‡':'e','á»ƒ':'e','á»…':'e',
      'Ã¬':'i','Ã­':'i','á»‹':'i','á»‰':'i','Ä©':'i','Ã²':'o','Ã³':'o','á»':'o','á»':'o','Ãµ':'o','Ã´':'o','á»“':'o','á»‘':'o','á»™':'o','á»•':'o','á»—':'o','Æ¡':'o','á»':'o','á»›':'o','á»£':'o','á»Ÿ':'o','á»¡':'o',
      'Ã¹':'u','Ãº':'u','á»¥':'u','á»§':'u','Å©':'u','Æ°':'u','á»«':'u','á»©':'u','á»±':'u','á»­':'u','á»¯':'u','á»³':'y','Ã½':'y','á»µ':'y','á»·':'y','á»¹':'y','Ä‘':'d',
    };
    var result = value.toLowerCase();
    replacements.forEach((from, to) => result = result.replaceAll(from, to));
    return result;
  }

  List<FacilityModel> _findFacilities(String query) {
    final q = _normalizeSearchText(query.trim());
    if (q.isEmpty) return [];
    return _facilities.where((f) {
      final searchable = _normalizeSearchText(
        '${f.name} ${f.address} ${f.id} ${f.facilityType} ${f.riskLevel} ${_statusLabel(f.status)}',
      );
      return searchable.contains(q);
    }).toList();
  }

  List<HydrantModel> _findHydrants(String query) {
    final q = _normalizeSearchText(query.trim());
    if (q.isEmpty) return [];
    return MockMapData.hydrants.where((h) {
      final searchable = _normalizeSearchText('${h.name} ${h.id} ${h.type}');
      return searchable.contains(q);
    }).toList();
  }

  void _submitSearch(String value) {
    final query = value.trim();
    if (query.isEmpty) return;
    FocusScope.of(context).unfocus();
    setState(() {
      _submittedSearchQuery = query;
      _showSearchResultsPage = true;
      _selectedFacility = null;
    });
  }

  void _backToMapFromSearch() {
    setState(() {
      _showSearchResultsPage = false;
      _searchController.clear();
      _submittedSearchQuery = '';
    });
  }

  // Má»Ÿ trang lá»›p báº£n Ä‘á»“ dÆ°á»›i dáº¡ng mÃ n hÃ¬nh mobile riÃªng.
  void _go(_GisPage page) {
    if (page == _GisPage.layers) {
      FocusScope.of(context).unfocus();
      setState(() {
        _showLayersPage = true;
        _showSearchResultsPage = false;
        _showDetailPage = false;
      });
      return;
    }
    if (page == _GisPage.map) {
      setState(() {
        _showLayersPage = false;
        _showSearchResultsPage = false;
        _showDetailPage = false;
      });
    }
  }

  void _openFilter() {
  _draftStatuses
    ..clear()
    ..addAll(_selectedStatuses);

  showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    backgroundColor: Colors.transparent,
    builder: (sheetContext) => StatefulBuilder(
      builder: (context, setSheetState) {
        final allSelected = _draftStatuses.length == 3;

        return Container(
          padding: const EdgeInsets.fromLTRB(18, 18, 18, 22),
          decoration: const BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.vertical(
              top: Radius.circular(20),
            ),
          ),
          child: SafeArea(
            top: false,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Bá»™ lá»c cÆ¡ sá»Ÿ PCCC',
                  style: TextStyle(
                    fontSize: 17,
                    fontWeight: FontWeight.w700,
                    color: _ink,
                  ),
                ),
                const SizedBox(height: 5),
                const Text(
                  'Chá»n tráº¡ng thÃ¡i cÆ¡ sá»Ÿ muá»‘n hiá»ƒn thá»‹ trÃªn báº£n Ä‘á»“.',
                  style: TextStyle(fontSize: 11, color: _muted),
                ),
                const SizedBox(height: 12),

                CheckboxListTile(
                  contentPadding: EdgeInsets.zero,
                  dense: true,
                  title: const Text(
                    'Chá»n táº¥t cáº£',
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  value: allSelected,
                  activeColor: _primary,
                  onChanged: (value) {
                    setSheetState(() {
                      if (value == true) {
                        _draftStatuses
                          ..clear()
                          ..addAll([
                            'DA_KIEM_TRA',
                            'CHUA_KIEM_TRA',
                            'QUA_HAN',
                          ]);
                      } else {
                        _draftStatuses.clear();
                      }
                    });
                  },
                ),

                const Divider(),

                _filterCheck(
                  'DA_KIEM_TRA',
                  'Äáº¡t chuáº©n / An toÃ n',                  setSheetState,
                ),
                _filterCheck(
                  'CHUA_KIEM_TRA',
                  'Cáº£nh bÃ¡o',
                  setSheetState,
                ),
                _filterCheck(
                  'QUA_HAN',
                  'Vi pháº¡m / Sá»± cá»‘',
                  setSheetState,
                ),

                const SizedBox(height: 14),

                _primaryButton('Ãp dá»¥ng bá»™ lá»c', () {
                  setState(() {
                    _selectedStatuses
                      ..clear()
                      ..addAll(_draftStatuses);

                    _selectedFacility = null;

                  });

                  Navigator.pop(sheetContext);
                }),

                const SizedBox(height: 7),

                _secondaryButton(
                  'Äáº·t láº¡i bá»™ lá»c',
                  () {
                    setSheetState(() {
                      _draftStatuses
                        ..clear()
                        ..addAll([
                          'DA_KIEM_TRA',
                          'CHUA_KIEM_TRA',
                          'QUA_HAN',
                        ]);
                    });
                  },
                ),
              ],
            ),
          ),
        );
      },
    ),
  );
}

  Widget _filterCheck(String key, String label, StateSetter setSheetState) {
    return InkWell(
      onTap: () => setSheetState(() {
        if (_draftStatuses.contains(key)) { _draftStatuses.remove(key); }
        else { _draftStatuses.add(key); }
      }),
      child: SizedBox(height: 42, child: Row(children: [
        Checkbox(
          value: _draftStatuses.contains(key), activeColor: _primary,
          visualDensity: VisualDensity.compact,
          onChanged: (v) => setSheetState(() { if (v == true) { _draftStatuses.add(key); } else { _draftStatuses.remove(key); } }),
        ),
        Text(label, style: const TextStyle(fontSize: 13, color: Color(0xFF374151))),
      ])),
    );
  }

  void _selectFacility(FacilityModel facility) {
    setState(() => _selectedFacility = facility);
    _mapController.move(LatLng(facility.latitude, facility.longitude), 15);
  }

  void _openDetail(FacilityModel facility) {
    FocusScope.of(context).unfocus();
    setState(() {
      _detailFacility = facility;
      _selectedFacility = null;
      _showSearchResultsPage = false;
      _showLayersPage = false;
      _showDetailPage = true;
    });
  }

  Future<void> _locate() async {
  setState(() => _locating = true);

  try {
    // Kiá»ƒm tra dá»‹ch vá»¥ GPS
    final serviceEnabled =
        await Geolocator.isLocationServiceEnabled();

    if (!serviceEnabled) {
      throw Exception('Vui lÃ²ng báº­t dá»‹ch vá»¥ Ä‘á»‹nh vá»‹ GPS.');
    }

    // Kiá»ƒm tra quyá»n truy cáº­p vá»‹ trÃ­
    LocationPermission permission =
        await Geolocator.checkPermission();

    if (permission == LocationPermission.denied) {
      permission = await Geolocator.requestPermission();
    }

    if (permission == LocationPermission.denied) {
      throw Exception('Báº¡n chÆ°a cáº¥p quyá»n truy cáº­p vá»‹ trÃ­.');
    }

    if (permission == LocationPermission.deniedForever) {
      throw Exception(
        'Quyá»n vá»‹ trÃ­ Ä‘Ã£ bá»‹ tá»« chá»‘i vÄ©nh viá»…n. '
        'HÃ£y cáº¥p quyá»n trong cÃ i Ä‘áº·t thiáº¿t bá»‹.',
      );
    }

    // Láº¥y tá»a Ä‘á»™ GPS tháº­t
    final position = await Geolocator.getCurrentPosition(
      locationSettings: const LocationSettings(
        accuracy: LocationAccuracy.high,
      ),
    );

    final userPosition = LatLng(
      position.latitude,
      position.longitude,
    );
    if (!mounted) return;

setState(() {
  _currentPosition = userPosition;
});

    if (!mounted) return;

    setState(() {
      _locating = false;
    });

    // Di chuyá»ƒn báº£n Ä‘á»“ Ä‘áº¿n vá»‹ trÃ­ hiá»‡n táº¡i
    _mapController.move(userPosition, 16);

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('ÄÃ£ xÃ¡c Ä‘á»‹nh vá»‹ trÃ­ hiá»‡n táº¡i!'),
      ),
    );
  } catch (e) {
    if (!mounted) return;

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(e.toString().replaceFirst('Exception: ', '')),
      ),
    );
  } finally {
    if (mounted) {
      setState(() => _locating = false);
    }
  }
}

  Future<void> _openDirections(FacilityModel facility) async {
  // Náº¿u chÆ°a cÃ³ GPS thÃ¬ láº¥y vá»‹ trÃ­ hiá»‡n táº¡i
  if (_currentPosition == null) {
    await _locate();
  }

  if (!mounted) return;

  // Kiá»ƒm tra láº¡i GPS
  final currentPosition = _currentPosition;

  if (currentPosition == null) {
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('KhÃ´ng láº¥y Ä‘Æ°á»£c vá»‹ trÃ­ GPS. Vui lÃ²ng Ä‘á»‹nh vá»‹ láº¡i.'),
      ),
    );
    return;
  }

  // Táº¡o tuyáº¿n Ä‘Æ°á»ng tá»« vá»‹ trÃ­ hiá»‡n táº¡i Ä‘áº¿n cÆ¡ sá»Ÿ
  final uri = Uri.https(
    'www.google.com',
    '/maps/dir/',
    {
      'api': '1',
      'origin':
          '${currentPosition.latitude},${currentPosition.longitude}',
      'destination':
          '${facility.latitude},${facility.longitude}',
      'travelmode': 'driving',
    },
  );

  try {
    final opened = await launchUrl(
      uri,
      mode: LaunchMode.platformDefault,
    );

    if (!opened && mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('KhÃ´ng thá»ƒ má»Ÿ báº£n Ä‘á»“ chá»‰ Ä‘Æ°á»ng.'),
        ),
      );
    }
  } catch (e) {
    if (!mounted) return;

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('Lá»—i má»Ÿ báº£n Ä‘á»“: $e')),
    );
  }
}

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: _pageBg,
      body: SafeArea(child: Column(children: [
        Expanded(child: _buildCurrentPage()),
        if (!_showSearchResultsPage && !_showLayersPage && !_showDetailPage) _buildBottomNavigation(),
      ])),
    );
  }

  Widget _buildCurrentPage() {
    // Trang káº¿t quáº£ lÃ  má»™t mÃ n hÃ¬nh mobile riÃªng; nÃºt quay láº¡i á»Ÿ Ä‘áº§u trang.
    if (_showSearchResultsPage) return _buildSearchResultsPage();
    if (_showLayersPage) return _buildLayersPage();
    if (_showDetailPage) return _buildDetailPage();
    return _buildMapPage();
  }

  Widget _buildMapPage() {
    return Column(children: [
      _buildMapHeader(),
      _buildSearchEntry(),
      Padding(
        padding: const EdgeInsets.fromLTRB(14, 0, 14, 10),
        child: Row(children: [
          _smallPill(Icons.filter_alt_outlined, 'Bá»™ lá»c', _openFilter),
          const SizedBox(width: 8),
          _smallPill(Icons.water_drop_outlined, 'Trá»¥ nÆ°á»›c', () => setState(() => _showHydrants = !_showHydrants), selected: _showHydrants),
          const Spacer(),
          Text('${_visibleFacilities.length} cÆ¡ sá»Ÿ', style: const TextStyle(fontSize: 11, color: _muted)),
        ]),
      ),
      Expanded(child: _buildMapCanvas()),
    ]);
  }

  Widget _buildMapHeader() {
    return Container(
      color: Colors.white,
      padding: const EdgeInsets.fromLTRB(14, 10, 14, 10),
      child: Row(children: [
        _headerButton(Icons.menu, () {}),
        const SizedBox(width: 10),
        const Expanded(child: Text('Báº£n Ä‘á»“ sá»‘\nGIS', style: TextStyle(fontSize: 18, height: 1.05, fontWeight: FontWeight.w800, color: _ink))),
        Container(width: 34, height: 34, alignment: Alignment.center, decoration: const BoxDecoration(color: Color(0xFFE8F0FF), shape: BoxShape.circle), child: const Text('NA', style: TextStyle(color: _primary, fontSize: 10, fontWeight: FontWeight.bold))),
        const SizedBox(width: 8),
        _headerButton(Icons.settings_outlined, () {}),
        const SizedBox(width: 5),
        Stack(children: [
          _headerButton(Icons.notifications_none, () {}),
          Positioned(right: 9, top: 8, child: Container(width: 6, height: 6, decoration: const BoxDecoration(color: Color(0xFFDC2626), shape: BoxShape.circle))),
        ]),
      ]),
    );
  }

  Widget _headerButton(IconData icon, VoidCallback onTap) => Material(
    color: Colors.white,
    child: InkWell(onTap: onTap, borderRadius: BorderRadius.circular(10), child: SizedBox(width: 36, height: 36, child: Icon(icon, size: 19, color: _ink))),
  );


  Widget _buildSearchEntry() {
    final query = _searchController.text.trim();
    final facilities = _findFacilities(query).take(4).toList();
    final hydrants = _findHydrants(query).take(3).toList();
    final hasSuggestions = query.isNotEmpty;

    return Padding(
      padding: const EdgeInsets.fromLTRB(14, 2, 14, 10),
      child: Column(children: [
        TextField(
          controller: _searchController,
          textInputAction: TextInputAction.search,
          onChanged: (_) => setState(() {}),
          onSubmitted: _submitSearch,
          decoration: InputDecoration(
            hintText: 'TÃ¬m Ä‘á»‹a Ä‘iá»ƒm, cÆ¡ sá»Ÿ, trá»¥ nÆ°á»›c...',
            prefixIcon: const Icon(Icons.search, size: 19),
            suffixIcon: query.isEmpty ? null : IconButton(
              icon: const Icon(Icons.close, size: 18),
              onPressed: () { _searchController.clear(); setState(() {}); },
            ),
            filled: true,
            fillColor: Colors.white,
            contentPadding: const EdgeInsets.symmetric(vertical: 10),
            border: OutlineInputBorder(borderRadius: BorderRadius.circular(11), borderSide: const BorderSide(color: _line)),
            enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(11), borderSide: const BorderSide(color: _line)),
          ),
        ),
        if (hasSuggestions) ...[
          const SizedBox(height: 5),
          Container(
            width: double.infinity,
            constraints: const BoxConstraints(maxHeight: 250),
            decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(10), border: Border.all(color: _line), boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.08), blurRadius: 8)]),
            child: SingleChildScrollView(child: Column(children: [
              ...facilities.map((f) => _buildFacilitySuggestion(f)),
              ...hydrants.map((h) => _buildHydrantSuggestion(h)),
              if (facilities.isEmpty && hydrants.isEmpty)
                const Padding(padding: EdgeInsets.all(12), child: Align(alignment: Alignment.centerLeft, child: Text('ChÆ°a cÃ³ gá»£i Ã½ phÃ¹ há»£p. Nháº¥n Enter Ä‘á»ƒ tÃ¬m trong toÃ n bá»™ dá»¯ liá»‡u.', style: TextStyle(fontSize: 11, color: _muted)))),
              const Divider(height: 1),
              InkWell(
                onTap: () => _submitSearch(query),
                child: Padding(padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12), child: Row(children: [const Icon(Icons.search, color: _primary, size: 18), const SizedBox(width: 9), Expanded(child: Text('TÃ¬m táº¥t cáº£ káº¿t quáº£ cho "$query"', style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: _primary))), const Icon(Icons.chevron_right, size: 17, color: _muted)])),
              ),
            ])),
          ),
        ],
      ]),
    );
  }

  Widget _buildFacilitySuggestion(FacilityModel f) => InkWell(
    onTap: () {
      _searchController.clear();
      FocusScope.of(context).unfocus();
      setState(() { _selectedFacility = f; _showSearchResultsPage = false; });
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted) _mapController.move(LatLng(f.latitude, f.longitude), 15);
      });
    },
    child: Padding(padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10), child: Row(children: [
      const Icon(Icons.business_outlined, color: _primary, size: 19), const SizedBox(width: 9),
      Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(f.name, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: _ink)), const SizedBox(height: 3), Text('${f.id} Â· ${f.address} Â· ${f.facilityType}', maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 10, color: _muted))])),
      const Icon(Icons.chevron_right, size: 17, color: _muted),
    ])),
  );

  Widget _buildHydrantSuggestion(HydrantModel h) => InkWell(
    onTap: () {
      _searchController.clear();
      FocusScope.of(context).unfocus();
      setState(() { _selectedFacility = null; _showSearchResultsPage = false; });
      _mapController.move(LatLng(h.latitude, h.longitude), 16);
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('${h.name} Â· ${h.type} Â· ${h.id}')));
    },
    child: Padding(padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10), child: Row(children: [
      const Icon(Icons.water_drop_outlined, color: Color(0xFF0B8BD9), size: 19), const SizedBox(width: 9),
      Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(h.name, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: _ink)), const SizedBox(height: 3), Text('${h.id} Â· ${h.type}', style: const TextStyle(fontSize: 10, color: _muted))])),
      const Icon(Icons.chevron_right, size: 17, color: _muted),
    ])),
  );

  Widget _buildSearchResultsPage() {
    final facilities = _findFacilities(_submittedSearchQuery);
    final hydrants = _findHydrants(_submittedSearchQuery);
    final total = facilities.length + hydrants.length;
    return Column(children: [
      Container(color: Colors.white, padding: const EdgeInsets.fromLTRB(8, 5, 14, 12), child: Row(children: [
        IconButton(onPressed: _backToMapFromSearch, icon: const Icon(Icons.arrow_back, color: _ink)),
        const Expanded(child: Text('Káº¿t quáº£ tÃ¬m kiáº¿m', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800, color: _ink))),
      ])),
      Padding(padding: const EdgeInsets.fromLTRB(14, 10, 14, 8), child: Container(width: double.infinity, padding: const EdgeInsets.all(12), decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(10), border: Border.all(color: _line)), child: Row(children: [const Icon(Icons.search, color: _primary, size: 18), const SizedBox(width: 8), Expanded(child: Text('"$_submittedSearchQuery"', style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: _ink))), Text('$total káº¿t quáº£', style: const TextStyle(fontSize: 10, color: _muted))]))),
      Expanded(child: total == 0
        ? const Center(child: Padding(padding: EdgeInsets.all(24), child: Column(mainAxisSize: MainAxisSize.min, children: [Icon(Icons.search_off, size: 42, color: _muted), SizedBox(height: 10), Text('KhÃ´ng tÃ¬m tháº¥y káº¿t quáº£ phÃ¹ há»£p', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: _ink)), SizedBox(height: 5), Text('Thá»­ tá»« khÃ³a khÃ¡c hoáº·c kiá»ƒm tra dá»¯ liá»‡u cÆ¡ sá»Ÿ vÃ  háº¡ táº§ng PCCC.', textAlign: TextAlign.center, style: TextStyle(fontSize: 11, color: _muted))])))
        : ListView(padding: const EdgeInsets.fromLTRB(14, 4, 14, 18), children: [
            if (facilities.isNotEmpty) ...[
              _searchSectionTitle('CÆ  Sá»ž PCCC', facilities.length),
              ...facilities.map(_buildFacilityResultCard),
            ],
            if (hydrants.isNotEmpty) ...[
              _searchSectionTitle('TRá»¤ NÆ¯á»šC / NGUá»’N NÆ¯á»šC', hydrants.length),
              ...hydrants.map(_buildHydrantResultCard),
            ],
          ])),
    ]);
  }

  Widget _searchSectionTitle(String title, int count) => Padding(padding: const EdgeInsets.fromLTRB(2, 12, 2, 8), child: Row(children: [Text(title, style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w800, color: _muted, letterSpacing: .4)), const Spacer(), Text('$count', style: const TextStyle(fontSize: 10, color: _muted))]));

  Widget _buildFacilityResultCard(FacilityModel f) => InkWell(
    onTap: () {
      setState(() { _showSearchResultsPage = false; _searchController.clear(); _selectedFacility = f; });
      WidgetsBinding.instance.addPostFrameCallback((_) { if (mounted) _mapController.move(LatLng(f.latitude, f.longitude), 15); });
    },
    borderRadius: BorderRadius.circular(10),
    child: Container(margin: const EdgeInsets.only(bottom: 8), padding: const EdgeInsets.all(12), decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(10), border: Border.all(color: _line)), child: Row(children: [const Icon(Icons.business_outlined, color: _primary, size: 21), const SizedBox(width: 10), Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(f.name, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: _ink)), const SizedBox(height: 4), Text('${f.id} Â· ${f.facilityType}', style: const TextStyle(fontSize: 10, color: _muted)), const SizedBox(height: 3), Text(f.address, style: const TextStyle(fontSize: 11, color: Color(0xFF4B5563))), const SizedBox(height: 5), Text(_statusLabel(f.status), style: TextStyle(fontSize: 10, color: _statusColor(f.status), fontWeight: FontWeight.w700))])), const Icon(Icons.chevron_right, color: _muted)])),
  );

  Widget _buildHydrantResultCard(HydrantModel h) => InkWell(
    onTap: () {
      setState(() { _showSearchResultsPage = false; _searchController.clear(); _selectedFacility = null; });
      WidgetsBinding.instance.addPostFrameCallback((_) { if (mounted) _mapController.move(LatLng(h.latitude, h.longitude), 16); });
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('${h.name} Â· ${h.type} Â· ${h.id}')));
    },
    borderRadius: BorderRadius.circular(10),
    child: Container(margin: const EdgeInsets.only(bottom: 8), padding: const EdgeInsets.all(12), decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(10), border: Border.all(color: _line)), child: Row(children: [const Icon(Icons.water_drop_outlined, color: Color(0xFF0B8BD9), size: 21), const SizedBox(width: 10), Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(h.name, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: _ink)), const SizedBox(height: 4), Text('${h.id} Â· ${h.type}', style: const TextStyle(fontSize: 10, color: _muted)), Text('VÄ© Ä‘á»™ ${h.latitude.toStringAsFixed(5)} Â· Kinh Ä‘á»™ ${h.longitude.toStringAsFixed(5)}', style: const TextStyle(fontSize: 10, color: _muted))])), const Icon(Icons.chevron_right, color: _muted)])),
  );

  Widget _smallPill(IconData icon, String label, VoidCallback onTap, {bool selected = false}) => Material(
    color: Colors.white,
    child: InkWell(onTap: onTap, borderRadius: BorderRadius.circular(30), child: Container(height: 31, padding: const EdgeInsets.symmetric(horizontal: 12), decoration: BoxDecoration(borderRadius: BorderRadius.circular(30), border: Border.all(color: selected ? const Color(0xFF93C5FD) : _line)), child: Row(children: [Icon(icon, size: 13, color: selected ? const Color(0xFF0B8BD9) : _ink), const SizedBox(width: 5), Text(label, style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: selected ? const Color(0xFF0B8BD9) : _ink))]))),
  );


  List<Marker> _buildFacilityMarkers() {
    final facilities = _visibleFacilities;

    if (_currentZoom >= 15 || facilities.length <= 1) {
      return facilities.map(_facilityMarker).toList();
    }

    final remaining = List<FacilityModel>.from(facilities);
    final List<Marker> markers = [];

    final distanceThreshold = _currentZoom >= 13 ? 0.003 : 0.008;

    while (remaining.isNotEmpty) {
      final first = remaining.removeAt(0);
      final cluster = <FacilityModel>[first];

      remaining.removeWhere((facility) {
        final close =
            (facility.latitude - first.latitude).abs() < distanceThreshold &&
            (facility.longitude - first.longitude).abs() < distanceThreshold;

        if (close) cluster.add(facility);
        return close;
      });

      if (cluster.length == 1) {
        markers.add(_facilityMarker(first));
      } else {
        final centerLat =
            cluster.map((f) => f.latitude).reduce((a, b) => a + b) /
                cluster.length;

        final centerLng =
            cluster.map((f) => f.longitude).reduce((a, b) => a + b) /
                cluster.length;

        markers.add(
          Marker(
            point: LatLng(centerLat, centerLng),
            width: 48,
            height: 48,
            child: GestureDetector(
              onTap: () {
                _mapController.move(
                  LatLng(centerLat, centerLng),
                  _currentZoom + 2,
                );
              },
              child: Container(
                decoration: BoxDecoration(
                  color: const Color(0xFF2563EB),
                  shape: BoxShape.circle,
                  border: Border.all(color: Colors.white, width: 3),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withValues(alpha: 0.2),
                      blurRadius: 6,
                    ),
                  ],
                ),
                alignment: Alignment.center,
                child: Text(
                  '${cluster.length}',
                  style: const TextStyle(
                    color: Colors.white,
                    fontWeight: FontWeight.bold,
                    fontSize: 14,
                  ),
                ),
              ),
            ),
          ),
        );
      }
    }

    return markers;
  }

  Marker _facilityMarker(FacilityModel facility) {
    final color = _statusColor(facility.status);
    final selected = _selectedFacility?.id == facility.id;

    return Marker(
      point: LatLng(facility.latitude, facility.longitude),
      width: 38,
      height: 42,
      child: GestureDetector(
        onTap: () => _selectFacility(facility),
        child: Container(
          alignment: Alignment.center,
          child: Container(
            width: selected ? 19 : 15,
            height: selected ? 19 : 15,
            decoration: BoxDecoration(
              color: color,
              shape: BoxShape.circle,
              border: Border.all(color: Colors.white, width: 2),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withValues(alpha: 0.18),
                  blurRadius: 5,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildMapCanvas() => Stack(
        children: [
          FlutterMap(
            mapController: _mapController,
            options: MapOptions(
              initialCenter: const LatLng(10.807, 106.690),
              initialZoom: 11.5,
              minZoom: 5,
              maxZoom: 18,
              onPositionChanged: (camera, hasGesture) {
                if ((_currentZoom - camera.zoom).abs() > 0.01) {
                  setState(() {
                    _currentZoom = camera.zoom;
                  });
                }
              },
            ),
            children: [
              TileLayer(
  urlTemplate: _showSatellite
      ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
      : 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  userAgentPackageName: 'com.gtel.safefire',
),
              MarkerLayer(
                markers: [
                  if (_showFacilities) ..._buildFacilityMarkers(),

                  if (_showHydrants)
                    ...MockMapData.hydrants.map((hydrant) => Marker(
                      point: LatLng(hydrant.latitude, hydrant.longitude),
                      width: 38,
                      height: 42,
                      child: GestureDetector(
                        onTap: () => ScaffoldMessenger.of(context).showSnackBar(
                          SnackBar(content: Text('${hydrant.name} Â· ${hydrant.type} Â· ${hydrant.id}')),
                        ),
                        child: Container(
                          decoration: BoxDecoration(
                            color: const Color(0xFF0B8BD9),
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(color: Colors.white, width: 2),
                            boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.18), blurRadius: 5)],
                          ),
                          child: const Icon(Icons.water_drop, color: Colors.white, size: 18),
                        ),
                      ),
                    )),
                ],
              ),
              if (_currentPosition != null)
  MarkerLayer(
    markers: [
      Marker(
        point: _currentPosition!,
        width: 36,
        height: 36,
        child: Container(
          decoration: BoxDecoration(
            color: const Color(0xFF2196F3).withValues(alpha: 0.18),
            shape: BoxShape.circle,
          ),
          child: Center(
            child: Container(
              width: 16,
              height: 16,
              decoration: BoxDecoration(
                color: const Color(0xFF2196F3),
                shape: BoxShape.circle,
                border: Border.all(
                  color: Colors.white,
                  width: 3,
                ),
                boxShadow: const [
                  BoxShadow(
                    color: Colors.black26,
                    blurRadius: 5,
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    ],
  ),
            ],
          ),


          // CÃ¡c nÃºt Ä‘iá»u khiá»ƒn báº£n Ä‘á»“
          Positioned(
            right: 14,
            top: 130,
            child: Column(
              children: [
                // NÃºt má»Ÿ lá»›p báº£n Ä‘á»“: chá»‰ hiá»ƒn thá»‹ biá»ƒu tÆ°á»£ng
                _mapControl(
                  Icons.layers_outlined,
                  () => _go(_GisPage.layers),
                ),

                const SizedBox(height: 9),

                // PhÃ³ng to
                _mapControl(
                  Icons.add,
                  () => _mapController.move(
                    _mapController.camera.center,
                    _currentZoom + 1,
                  ),
                ),

                const SizedBox(height: 2),

                // Thu nhá»
                _mapControl(
                  Icons.remove,
                  () => _mapController.move(
                    _mapController.camera.center,
                    _currentZoom - 1,
                  ),
                ),

                const SizedBox(height: 9),

                // Äá»‹nh vá»‹
                _mapControl(
                  Icons.my_location,
                  _locate,
                ),
              ],
            ),
          ),

          // ChÃº giáº£i mÃ u tráº¡ng thÃ¡i
Positioned(
  left: 12,
  top: 12,
  child: _buildMapLegend(),
),

          // ThÃ´ng tin cÆ¡ sá»Ÿ Ä‘Æ°á»£c chá»n
          if (_selectedFacility != null)
            Positioned(
              left: 14,
              right: 14,
              bottom: 16,
              child: _buildPopupCard(_selectedFacility!),
            ),
        ],
      );

  Widget _buildMapLegend() {
  return Container(
    padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 9),
    decoration: BoxDecoration(
      color: Colors.white,
      borderRadius: BorderRadius.circular(10),
      boxShadow: [
        BoxShadow(
          color: Colors.black.withValues(alpha: 0.12),
          blurRadius: 8,
          offset: const Offset(0, 2),
        ),
      ],
    ),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        const Text(
          'CHÃš GIáº¢I Báº¢N Äá»’',
          style: TextStyle(
            fontSize: 10,
            fontWeight: FontWeight.bold,
            color: _ink,
          ),
        ),
        const SizedBox(height: 8),
        _legendItem(AppTheme.success, 'Äáº¡t chuáº©n / An toÃ n'),
        _legendItem(AppTheme.warning, 'Cáº£nh bÃ¡o'),
        _legendItem(AppTheme.danger, 'Vi pháº¡m / Sá»± cá»‘'),
        _legendItem(const Color(0xFF0B8BD9), 'Trá»¥ nÆ°á»›c'),
      ],
    ),
  );
}

Widget _legendItem(Color color, String label) {
  return Padding(
    padding: const EdgeInsets.only(bottom: 6),
    child: Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: 11,
          height: 11,
          decoration: BoxDecoration(
            color: color,
            shape: BoxShape.circle,
          ),
        ),
        const SizedBox(width: 8),
        Text(
          label,
          style: const TextStyle(
            fontSize: 10,
            color: Color(0xFF374151),
          ),
        ),
      ],
    ),
  );
}

  Widget _mapControl(IconData icon, VoidCallback onTap) => Material(color: Colors.white, elevation: 2, borderRadius: BorderRadius.circular(9), child: InkWell(onTap: onTap, borderRadius: BorderRadius.circular(9), child: SizedBox(width: 38, height: 38, child: Icon(icon, size: 19, color: _ink))));

  Widget _buildPopupCard(FacilityModel facility) {
    final color = _statusColor(facility.status);
    return Container(padding: const EdgeInsets.all(13), decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16), boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: .14), blurRadius: 20, offset: const Offset(0, 4))]), child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
      Row(children: [Expanded(child: Text(facility.name, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: _ink))), Container(padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4), decoration: BoxDecoration(color: color.withValues(alpha: .10), borderRadius: BorderRadius.circular(20)), child: Text(_statusLabel(facility.status), style: TextStyle(fontSize: 10, color: color, fontWeight: FontWeight.bold))), IconButton(visualDensity: VisualDensity.compact, onPressed: () => setState(() => _selectedFacility = null), icon: const Icon(Icons.close, size: 17, color: _muted)),]),
      Text('${facility.address} Â· Nguy cÆ¡ ${facility.riskLevel}', style: const TextStyle(fontSize: 11, color: _muted)),
      const SizedBox(height: 5),
      if (facility.status == 'QUA_HAN') const Text('Háº¡n kiá»ƒm tra: QuÃ¡ háº¡n 15 ngÃ y', style: TextStyle(fontSize: 11, color: Color(0xFFDC2626), fontWeight: FontWeight.w600)),
      const SizedBox(height: 10),
      _primaryButton('Xem chi tiáº¿t', () => _openDetail(facility), height: 39),
    ]));
  }

  Widget _buildSubHeader(String title) => Container(color: Colors.white, padding: const EdgeInsets.fromLTRB(12, 8, 14, 8), child: Row(children: [IconButton(onPressed: () => _go(_GisPage.map), icon: const Icon(Icons.arrow_back, size: 19, color: _ink)), Expanded(child: Text(title, style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700, color: _ink))), Container(padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5), decoration: BoxDecoration(color: const Color(0xFFE8F1FF), borderRadius: BorderRadius.circular(20)), child: const Text('CÃ¡n bá»™', style: TextStyle(fontSize: 10, color: _primary, fontWeight: FontWeight.w700)))]));

  Widget _buildLayersPage() => Column(children: [
    _buildSubHeader('Lá»›p báº£n Ä‘á»“ GIS'),
    Expanded(child: SingleChildScrollView(padding: const EdgeInsets.all(14), child: Column(children: [
      _panel(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const Text('Báº­t/táº¯t lá»›p hiá»ƒn thá»‹', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: _ink)),
        const SizedBox(height: 10),
        _layerSwitch('CÆ¡ sá»Ÿ PCCC (${_facilities.length})', _showFacilities, (v) => setState(() => _showFacilities = v), Icons.business_outlined),
        _layerSwitch('Trá»¥ nÆ°á»›c (${MockMapData.hydrants.length})', _showHydrants, (v) => setState(() => _showHydrants = v), Icons.water_drop_outlined),
        _layerSwitch('VÃ¹ng nguy cÆ¡ cao', _showRiskZones, (v) => setState(() => _showRiskZones = v), Icons.warning_amber_outlined),
        _layerSwitch('Vá»‡ tinh', _showSatellite, (v) => setState(() => _showSatellite = v), Icons.satellite_alt_outlined),
        const SizedBox(height: 8),
        _infoLine(_currentPosition == null ? 'GPS cá»§a tÃ´i: ChÆ°a Ä‘á»‹nh vá»‹' : 'GPS cá»§a tÃ´i: ${_currentPosition!.latitude.toStringAsFixed(6)}, ${_currentPosition!.longitude.toStringAsFixed(6)}', icon: Icons.location_on_outlined),
        const SizedBox(height: 12),
        _primaryButton(_locating ? 'Äang Ä‘á»‹nh vá»‹...' : 'Äá»‹nh vá»‹ tÃ´i', _locate, icon: Icons.my_location),
        const SizedBox(height: 7),
        _secondaryButton('LÆ°u lá»›p hiá»ƒn thá»‹', () => _go(_GisPage.map)),
      ])),
      const SizedBox(height: 12), _mapPlaceholder(),
    ]))),
  ]);

  Widget _layerSwitch(String label, bool value, ValueChanged<bool> onChanged, IconData icon) => Container(margin: const EdgeInsets.only(bottom: 7), padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 2), decoration: BoxDecoration(color: const Color(0xFFF9FAFB), borderRadius: BorderRadius.circular(8), border: Border.all(color: _line)), child: Row(children: [Icon(icon, size: 15, color: _muted), const SizedBox(width: 8), Expanded(child: Text(label, style: const TextStyle(fontSize: 12, color: Color(0xFF374151)))), Checkbox(value: value, activeColor: _primary, visualDensity: VisualDensity.compact, onChanged: (v) => onChanged(v ?? false))]));

  Widget _buildDetailPage() {
    final f = _detailFacility;
    if (f == null) return Column(children: [_buildSubHeader('Chi tiáº¿t Ä‘iá»ƒm GIS'), const Expanded(child: Center(child: Text('ChÆ°a chá»n Ä‘iá»ƒm GIS')))]);
    final color = _statusColor(f.status);
    return Column(children: [
      _buildSubHeader('Chi tiáº¿t Ä‘iá»ƒm GIS'),
      Expanded(child: SingleChildScrollView(padding: const EdgeInsets.all(14), child: Column(children: [
        _panel(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text('${f.name} (${f.id})', style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: _ink)),
          const SizedBox(height: 10),
          _infoLine('${f.address} Â· Nguy cÆ¡ ${f.riskLevel} Â· ${_statusLabel(f.status)}'),
          const SizedBox(height: 8),
          _infoLine('GPS: ${f.latitude.toStringAsFixed(4)}Â° N, ${f.longitude.toStringAsFixed(4)}Â° E Â· ${f.status == 'QUA_HAN' ? 'Äáº¿n háº¡n phá»¥c tra' : 'Äá»§ Ä‘iá»u kiá»‡n'}', icon: Icons.location_on_outlined),
          const SizedBox(height: 11),
          _primaryButton('Xem há»“ sÆ¡', () {}, icon: Icons.description_outlined),
          const SizedBox(height: 7),
          _secondaryButton(
  'Chá»‰ Ä‘Æ°á»ng GPS',
  () => _openDirections(f),
  icon: Icons.near_me_outlined,
),
          const SizedBox(height: 7),
          _secondaryButton('Láº­p lá»‹ch kiá»ƒm tra', () {}, icon: Icons.calendar_month_outlined),
          const SizedBox(height: 6),
          Text('Tráº¡ng thÃ¡i: ${_statusLabel(f.status)}', style: TextStyle(fontSize: 11, color: color, fontWeight: FontWeight.w700)),
        ])),
        const SizedBox(height: 12), _mapPlaceholder(),
      ]))),
    ]);
  }

  Widget _panel({required Widget child}) => Container(width: double.infinity, padding: const EdgeInsets.all(14), decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(11), border: Border.all(color: _line)), child: child);

  Widget _infoLine(String text, {IconData? icon}) => Container(width: double.infinity, padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 10), decoration: BoxDecoration(color: const Color(0xFFF9FAFB), borderRadius: BorderRadius.circular(7), border: Border.all(color: _line)), child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [if (icon != null) ...[Icon(icon, size: 14, color: _muted), const SizedBox(width: 6)], Expanded(child: Text(text, style: const TextStyle(fontSize: 11, height: 1.4, color: Color(0xFF374151))))]));

  Widget _mapPlaceholder() => Container(height: 160, width: double.infinity, alignment: Alignment.center, decoration: BoxDecoration(color: const Color(0xFFE8F2FF), borderRadius: BorderRadius.circular(10)), child: const Row(mainAxisSize: MainAxisSize.min, children: [Icon(Icons.map_outlined, size: 16, color: _primary), SizedBox(width: 6), Text('Báº£n Ä‘á»“ GIS Android', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: _primary))]));

  Widget _primaryButton(String label, VoidCallback onPressed, {IconData? icon, double height = 42}) => SizedBox(width: double.infinity, height: height, child: ElevatedButton.icon(onPressed: onPressed, icon: icon == null ? const SizedBox.shrink() : Icon(icon, size: 15), label: Text(label, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700)), style: ElevatedButton.styleFrom(backgroundColor: _primary, foregroundColor: Colors.white, elevation: 0, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)))));

  Widget _secondaryButton(String label, VoidCallback onPressed, {IconData? icon}) => SizedBox(width: double.infinity, height: 42, child: OutlinedButton.icon(onPressed: onPressed, icon: icon == null ? const SizedBox.shrink() : Icon(icon, size: 15), label: Text(label, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600)), style: OutlinedButton.styleFrom(foregroundColor: _ink, side: const BorderSide(color: _line), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)))));

  Widget _buildBottomNavigation() {
    const items = <(String, IconData)>[
      ('Báº£n Ä‘á»“', Icons.map_outlined),
      ('CÆ¡ sá»Ÿ', Icons.business_outlined),
      ('Lá»‹ch', Icons.calendar_month_outlined),
      ('Vi pháº¡m', Icons.warning_amber_outlined),
      ('Há»“ sÆ¡', Icons.person_outline),
    ];

    return Container(
      decoration: const BoxDecoration(
        color: Colors.white,
        border: Border(top: BorderSide(color: _line)),
      ),
      padding: const EdgeInsets.fromLTRB(3, 6, 3, 5),
      child: Row(
        children: items.map((item) {
          final isMap = item.$1 == 'Báº£n Ä‘á»“';
          return Expanded(
            child: InkWell(
              // CÃ¡c má»¥c cÃ²n láº¡i lÃ  vá»‹ trÃ­ dÃ nh cho chá»©c nÄƒng sáº½ lÃ m sau.
              // KhÃ´ng gáº¯n Ä‘iá»u hÆ°á»›ng Ä‘á»ƒ luÃ´n á»Ÿ mÃ n hÃ¬nh Báº£n Ä‘á»“ GIS.
              onTap: isMap ? () => _go(_GisPage.map) : null,
              child: Padding(
                padding: const EdgeInsets.symmetric(vertical: 4),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(
                      item.$2,
                      size: 16,
                      color: isMap ? _primary : _muted,
                    ),
                    const SizedBox(height: 3),
                    Text(
                      item.$1,
                      style: TextStyle(
                        fontSize: 9,
                        fontWeight: FontWeight.w600,
                        color: isMap ? _primary : _muted,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          );
        }).toList(),
      ),
    );
  }
}

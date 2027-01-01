import 'dart:convert';

import '../models/facility_model.dart';

/// Dữ liệu GIS mẫu theo chuẩn GeoJSON FeatureCollection.
class MockMapData {
  static const String facilitiesGeoJson = '''
  {
    "type": "FeatureCollection",
    "features": [
      {"type":"Feature","properties":{"id":"CS001","name":"Trung tâm thương mại","address":"Quận 1, TP. Hồ Chí Minh","status":"DA_KIEM_TRA","riskLevel":"CAO","facilityType":"Trung tâm thương mại"},"geometry":{"type":"Point","coordinates":[106.7009,10.7769]}},
      {"type":"Feature","properties":{"id":"CS002","name":"Nhà xưởng sản xuất","address":"Quận 12, TP. Hồ Chí Minh","status":"CHUA_KIEM_TRA","riskLevel":"CAO","facilityType":"Nhà xưởng"},"geometry":{"type":"Point","coordinates":[106.6413,10.8672]}},
      {"type":"Feature","properties":{"id":"CS003","name":"Khách sạn Hoa Sen","address":"Quận 3, TP. Hồ Chí Minh","status":"QUA_HAN","riskLevel":"TRUNG_BINH","facilityType":"Khách sạn"},"geometry":{"type":"Point","coordinates":[106.6865,10.7825]}},
      {"type":"Feature","properties":{"id":"CS004","name":"Trường Ánh Dương","address":"Bình Thạnh, TP. Hồ Chí Minh","status":"DA_KIEM_TRA","riskLevel":"THAP","facilityType":"Trường học"},"geometry":{"type":"Point","coordinates":[106.7109,10.8016]}},
      {"type":"Feature","properties":{"id":"CS005","name":"Chung cư Green Home","address":"Thủ Đức, TP. Hồ Chí Minh","status":"CHUA_KIEM_TRA","riskLevel":"TRUNG_BINH","facilityType":"Chung cư"},"geometry":{"type":"Point","coordinates":[106.7717,10.8506]}},
      {"type":"Feature","properties":{"id":"CS006","name":"Kho hàng tổng hợp","address":"Tân Bình, TP. Hồ Chí Minh","status":"QUA_HAN","riskLevel":"CAO","facilityType":"Kho hàng"},"geometry":{"type":"Point","coordinates":[106.6521,10.8012]}}
    ]
  }
  ''';

  /// Đọc FeatureCollection và chuyển các Point thành FacilityModel.
  /// GeoJSON dùng thứ tự tọa độ [kinh độ, vĩ độ].
  static List<FacilityModel> facilitiesFromGeoJson(String rawGeoJson) {
    final decoded = jsonDecode(rawGeoJson) as Map<String, dynamic>;
    if (decoded['type'] != 'FeatureCollection') {
      throw const FormatException('Dữ liệu phải có type là FeatureCollection.');
    }

    final features = decoded['features'] as List<dynamic>? ?? const [];
    return features.map((item) {
      final feature = item as Map<String, dynamic>;
      final properties = feature['properties'] as Map<String, dynamic>? ?? {};
      final geometry = feature['geometry'] as Map<String, dynamic>?;
      if (geometry == null || geometry['type'] != 'Point') {
        throw const FormatException('Mỗi cơ sở phải có geometry dạng Point.');
      }
      final coordinates = geometry['coordinates'] as List<dynamic>;
      if (coordinates.length < 2 || coordinates[0] is! num || coordinates[1] is! num) {
        throw const FormatException('Tọa độ GeoJSON không hợp lệ.');
      }

      return FacilityModel(
        id: properties['id'].toString(),
        name: properties['name']?.toString() ?? '',
        address: properties['address']?.toString() ?? '',
        longitude: (coordinates[0] as num).toDouble(),
        latitude: (coordinates[1] as num).toDouble(),
        status: properties['status']?.toString() ?? 'CHUA_KIEM_TRA',
        riskLevel: properties['riskLevel']?.toString() ?? 'THAP',
        facilityType: properties['facilityType']?.toString() ?? '',
      );
    }).toList();
  }

  static List<FacilityModel> get facilities =>
      facilitiesFromGeoJson(facilitiesGeoJson);

  /// Tọa độ trụ nước/nguồn nước mẫu để hiển thị lớp hạ tầng PCCC.
  /// Đây là dữ liệu minh họa, cần thay bằng API/backend khi tích hợp thật.
  static const List<HydrantModel> hydrants = [
    HydrantModel(id: 'TN001', name: 'Trụ nước Quận 1', latitude: 10.7900, longitude: 106.6950, type: 'Trụ nước chữa cháy'),
    HydrantModel(id: 'TN002', name: 'Trụ nước Quận 3', latitude: 10.7820, longitude: 106.6810, type: 'Trụ nước chữa cháy'),
    HydrantModel(id: 'TN003', name: 'Trụ nước Bình Thạnh', latitude: 10.8030, longitude: 106.7120, type: 'Trụ nước chữa cháy'),
    HydrantModel(id: 'TN004', name: 'Nguồn nước Thủ Đức', latitude: 10.8460, longitude: 106.7680, type: 'Nguồn nước'),
    HydrantModel(id: 'TN005', name: 'Trụ nước Tân Bình', latitude: 10.8000, longitude: 106.6570, type: 'Trụ nước chữa cháy'),
    HydrantModel(id: 'TN006', name: 'Trụ nước Quận 12', latitude: 10.8650, longitude: 106.6460, type: 'Trụ nước chữa cháy'),
  ];
}

class HydrantModel {
  final String id;
  final String name;
  final double latitude;
  final double longitude;
  final String type;

  const HydrantModel({
    required this.id,
    required this.name,
    required this.latitude,
    required this.longitude,
    required this.type,
  });
}

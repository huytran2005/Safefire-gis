
class FacilityModel {
  final String id;
  final String name;
  final String address;
  final double latitude;
  final double longitude;
  final String status;
  final String riskLevel;
  final String facilityType;

  const FacilityModel({
    required this.id,
    required this.name,
    required this.address,
    required this.latitude,
    required this.longitude,
    required this.status,
    required this.riskLevel,
    required this.facilityType,
  });

  // Chuyển dữ liệu JSON từ Backend thành đối tượng
  factory FacilityModel.fromJson(Map<String, dynamic> json) {
    return FacilityModel(
      id: json['id'].toString(),
      name: json['name'] ?? '',
      address: json['address'] ?? '',
      latitude: (json['latitude'] as num).toDouble(),
      longitude: (json['longitude'] as num).toDouble(),
      status: json['status'] ?? 'CHUA_KIEM_TRA',
      riskLevel: json['riskLevel'] ?? 'THAP',
      facilityType: json['facilityType'] ?? '',
    );
  }

  // Chuyển đối tượng thành JSON
  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'address': address,
      'latitude': latitude,
      'longitude': longitude,
      'status': status,
      'riskLevel': riskLevel,
      'facilityType': facilityType,
    };
  }
}
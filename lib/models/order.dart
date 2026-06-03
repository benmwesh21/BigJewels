import 'package:bigjewels/models/cart_item.dart';

class Order {
  Order({
    required this.id,
    required this.items,
    required this.totalAmount,
    required this.status,
    required this.date,
  });

  factory Order.fromJson(Map<String, dynamic> json) {
    return Order(
      id: json['id'] as String,
      items: (json['items'] as List)
          .map((i) => CartItem.fromJson(i as Map<String, dynamic>))
          .toList(),
      totalAmount: (json['totalAmount'] as num).toDouble(),
      status: json['status'] as String,
      date: DateTime.parse(json['date'] as String),
    );
  }

  final String id;

  final List<CartItem> items;

  final double totalAmount;

  final String status;

  final DateTime date;

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'items': items.map((i) => i.toJson()).toList(),
      'totalAmount': totalAmount,
      'status': status,
      'date': date.toIso8601String(),
    };
  }
}

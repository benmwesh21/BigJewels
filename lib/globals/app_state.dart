import 'package:flutter/material.dart';
import 'package:bigjewels/globals/themes.dart';
import 'package:bigjewels/models/jewelry_product.dart';
import 'package:bigjewels/models/cart_item.dart';
import 'package:bigjewels/models/order.dart';
import 'package:provider/provider.dart';

class AppState extends ChangeNotifier {
  AppState();

  factory AppState.of(BuildContext context, {bool listen = true}) {
    return Provider.of<AppState>(context, listen: listen);
  }

  ThemeData _theme = lightTheme;

  ThemeData get theme {
    return _theme;
  }

  List<JewelryProduct> get products {
    return _products;
  }

  final List<CartItem> _cart = [];

  List<CartItem> get cart {
    return _cart;
  }

  final List<JewelryProduct> _wishlist = [];

  List<JewelryProduct> get wishlist {
    return _wishlist;
  }

  final List<Order> _orders = [];

  List<Order> get orders {
    return _orders;
  }

  double get cartTotal {
    return _cart.fold(
      0,
      (sum, item) => sum + (item.product.price * item.quantity),
    );
  }

  final List<JewelryProduct> _products = [
    JewelryProduct(
      id: '1',
      name: 'Diamond Solitaire Ring',
      description:
          'A classic 18k white gold ring with a stunning 1-carat diamond.',
      price: 150000,
      imageUrl:
          'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800',
      category: 'Rings',
    ),
    JewelryProduct(
      id: '2',
      name: 'Gold Herringbone Necklace',
      description:
          'Elegant 14k gold herringbone chain necklace for any occasion.',
      price: 45000,
      imageUrl:
          'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=800',
      category: 'Necklaces',
    ),
    JewelryProduct(
      id: '3',
      name: 'Pearl Drop Earrings',
      description:
          'Sophisticated freshwater pearl drop earrings with silver hooks.',
      price: 8500,
      imageUrl:
          'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800',
      category: 'Earrings',
    ),
    JewelryProduct(
      id: '4',
      name: 'Crystal Bangle Bracelet',
      description: 'Beautifully crafted bangle encrusted with fine crystals.',
      price: 12000,
      imageUrl:
          'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800',
      category: 'Bracelets',
    ),
    JewelryProduct(
      id: '5',
      name: 'Vintage Emerald Pendant',
      description: 'Exquisite emerald pendant surrounded by small diamonds.',
      price: 85000,
      imageUrl:
          'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800',
      category: 'Necklaces',
    ),
  ];

  void changeTheme(ThemeData theme) {
    _theme = theme;
    notifyListeners();
  }

  void addToCart(JewelryProduct product) {
    final index = _cart.indexWhere((item) => item.product.id == product.id);
    if (index != -1) {
      _cart[index].quantity++;
    } else {
      _cart.add(CartItem(product: product));
    }
    notifyListeners();
  }

  void removeFromCart(JewelryProduct product) {
    _cart.removeWhere((item) => item.product.id == product.id);
    notifyListeners();
  }

  void updateQuantity(JewelryProduct product, int quantity) {
    final index = _cart.indexWhere((item) => item.product.id == product.id);
    if (index != -1) {
      if (quantity <= 0) {
        _cart.removeAt(index);
      } else {
        _cart[index].quantity = quantity;
      }
      notifyListeners();
    }
  }

  void toggleWishlist(JewelryProduct product) {
    final index = _wishlist.indexWhere((item) => item.id == product.id);
    if (index != -1) {
      _wishlist.removeAt(index);
    } else {
      _wishlist.add(product);
    }
    notifyListeners();
  }

  bool isInWishlist(JewelryProduct product) {
    return _wishlist.any((item) => item.id == product.id);
  }

  void placeOrder() {
    if (_cart.isEmpty) {
      return;
    }
    final newOrder = Order(
      id: DateTime.now().millisecondsSinceEpoch.toString(),
      items: List.from(_cart),
      totalAmount: cartTotal,
      status: 'Processing',
      date: DateTime.now(),
    );
    _orders.add(newOrder);
    _cart.clear();
    notifyListeners();
  }
}

# BigJewels – Luxe Jewelry Shopping Application

An elegant, premium-tier Flutter application designed for a luxury jewelry shopping experience. BigJewels integrates state-of-the-art UI/UX patterns, standardizing high-end visual design with a modular Flutter codebase.

---

## 🌟 Key Features

- **Luxury Product Catalog**: Displays curated collections (Rings, Necklaces, Earrings, Bracelets) in a modern grid system.
- **Detailed Product Views**: Features premium, high-resolution product images, interactive wishlist status, category breakdowns, and a smooth bottom bar interaction for adding items to the cart.
- **Wishlist Support**: User-curated list of favorite items that updates state reactively across pages.
- **Shopping Bag / Cart**: Add/remove products, adjust quantities, view live subtotal, and enjoy free shipping calculation.
- **Simulated Checkout**: M-Pesa STK Push payment simulation with instant payment confirmations and automatic order history generation.
- **User Profiles & History**: Interactive order listings showing date, status, total cost, and specific order tracking.
- **Hero & Micro-animations**: Seamless transition flows between list cards and detailed product pages to keep the UI engaging.

---

## 🏗️ Architecture Overview

BigJewels is designed with modularity, scalability, and design consistency in mind. Below is an architectural overview of how state, routing, database, and logic layers interact:

### 1. State Management (Provider & ChangeNotifier)
The application handles its reactive state using the `provider` package. The centralized [AppState](file:///c:/Users/EthanK/OneDrive/Documents/New%20folder/ae63ee60-5ccd-4c34-9612-958f66b8cc1b/bigjewels/lib/globals/app_state.dart) class extends `ChangeNotifier`, providing a unified store for:
- App configuration (e.g. current active `ThemeData`).
- In-memory jewelry catalog data.
- Shopping cart items and aggregate sum calculations.
- User Wishlist items.
- Order history tracking.

Any modifications (e.g. adding items to the cart, liking a product, placing an order) trigger a call to `notifyListeners()`, which forces dependent UI widgets to re-render.

### 2. Navigation & Routing (GoRouter)
The routing configuration is managed using `go_router` in [router.dart](file:///c:/Users/EthanK/OneDrive/Documents/New%20folder/ae63ee60-5ccd-4c34-9612-958f66b8cc1b/bigjewels/lib/globals/router.dart).
- The root path (`/home-page`) loads the `HomePage`.
- Within the `HomePage`, a bottom navigation bar switches the active tab view using `AnimatedSwitcher` to transition smoothly between screens.
- Contextual navigation (like viewing a product's details or checking out) uses explicit Flutter navigation to push views like `ProductDetailPage` and `CheckoutPage` onto the stack.
---

## 📁 Directory Structure & File Mapping

Here is an architectural map of the codebase:

- 📂 [lib/](file:///c:/Users/EthanK/OneDrive/Documents/New%20folder/ae63ee60-5ccd-4c34-9612-958f66b8cc1b/bigjewels/lib)
  - 📂 **components/** — Reusable visual UI blocks.
    - [product_card.dart](file:///c:/Users/EthanK/OneDrive/Documents/New%20folder/ae63ee60-5ccd-4c34-9612-958f66b8cc1b/bigjewels/lib/components/product_card.dart) — The item card displaying name, price, images, wishlist button, and add-to-cart controls.
  - 📂 **globals/** — Core configuration and global application states.
    - [app_constants.dart](file:///c:/Users/EthanK/OneDrive/Documents/New%20folder/ae63ee60-5ccd-4c34-9612-958f66b8cc1b/bigjewels/lib/globals/app_constants.dart) — Global constants.
    - [app_state.dart](file:///c:/Users/EthanK/OneDrive/Documents/New%20folder/ae63ee60-5ccd-4c34-9612-958f66b8cc1b/bigjewels/lib/globals/app_state.dart) — Main provider holding lists of products, cart items, wishlist, and orders.
    - [router.dart](file:///c:/Users/EthanK/OneDrive/Documents/New%20folder/ae63ee60-5ccd-4c34-9612-958f66b8cc1b/bigjewels/lib/globals/router.dart) — Configured GoRouter setup.
    - [themes.dart](file:///c:/Users/EthanK/OneDrive/Documents/New%20folder/ae63ee60-5ccd-4c34-9612-958f66b8cc1b/bigjewels/lib/globals/themes.dart) — Color palettes, dark theme, and typography configurations.
  - 📂 **models/** — Structs, records, and serialization helper functions.
    - [jewelry_product.dart](file:///c:/Users/EthanK/OneDrive/Documents/New%20folder/ae63ee60-5ccd-4c34-9612-958f66b8cc1b/bigjewels/lib/models/jewelry_product.dart) — Model defining single jewelry catalog items.
    - [cart_item.dart](file:///c:/Users/EthanK/OneDrive/Documents/New%20folder/ae63ee60-5ccd-4c34-9612-958f66b8cc1b/bigjewels/lib/models/cart_item.dart) — Links product model with a counter.
    - [order.dart](file:///c:/Users/EthanK/OneDrive/Documents/New%20folder/ae63ee60-5ccd-4c34-9612-958f66b8cc1b/bigjewels/lib/models/order.dart) — Order receipt structures.
  - 📂 **pages/** — Pages loaded through navigation pathways.
    - [home_page.dart](file:///c:/Users/EthanK/OneDrive/Documents/New%20folder/ae63ee60-5ccd-4c34-9612-958f66b8cc1b/bigjewels/lib/pages/home_page.dart) — Shell page managing bottom tab navigation index.
    - [product_catalog_page.dart](file:///c:/Users/EthanK/OneDrive/Documents/New%20folder/ae63ee60-5ccd-4c34-9612-958f66b8cc1b/bigjewels/lib/pages/product_catalog_page.dart) — High-end grid displaying the shop items.
    - [product_detail_page.dart](file:///c:/Users/EthanK/OneDrive/Documents/New%20folder/ae63ee60-5ccd-4c34-9612-958f66b8cc1b/bigjewels/lib/pages/product_detail_page.dart) — Detailed view with description, pricing, and full add-to-cart layout.
    - [cart_page.dart](file:///c:/Users/EthanK/OneDrive/Documents/New%20folder/ae63ee60-5ccd-4c34-9612-958f66b8cc1b/bigjewels/lib/pages/cart_page.dart) — Detail sheet mapping out selected items, subtotals, and navigation to checkout.
    - [checkout_page.dart](file:///c:/Users/EthanK/OneDrive/Documents/New%20folder/ae63ee60-5ccd-4c34-9612-958f66b8cc1b/bigjewels/lib/pages/checkout_page.dart) — Interactive form requesting delivery data and executing simulated M-Pesa payments.
    - [wishlist_page.dart](file:///c:/Users/EthanK/OneDrive/Documents/New%20folder/ae63ee60-5ccd-4c34-9612-958f66b8cc1b/bigjewels/lib/pages/wishlist_page.dart) — Filtered layout showcasing products saved by the user.
    - [profile_page.dart](file:///c:/Users/EthanK/OneDrive/Documents/New%20folder/ae63ee60-5ccd-4c34-9612-958f66b8cc1b/bigjewels/lib/pages/profile_page.dart) — User profile card and historical order records.
  - [main.dart](file:///c:/Users/EthanK/OneDrive/Documents/New%20folder/ae63ee60-5ccd-4c34-9612-958f66b8cc1b/bigjewels/lib/main.dart) — Application entry point; initializes local device storage interfaces (`SharedPreferences`) and wraps the root app in the provider scope.

---

## 🛠️ Setup and Installation

Follow these steps to set up the project on your machine:

1. **Prerequisites**: Ensure you have [Flutter SDK](https://docs.flutter.dev/get-started/install) installed (version `>=3.2.0 <4.0.0`).
2. **Clone the Repository**:
   ```bash
   git clone <repository-url>
   cd bigjewels
   ```
3. **Install Dependencies**:
   ```bash
   flutter pub get
   ```
4. **Run the Application**:
   ```bash
   flutter run
   ```

---

## 🎨 Design Systems and Colors

BigJewels utilizes a rich, custom Material 3 color system configured with:
- **Light Theme**: High-contrast surface colors with a primary seed color of `0xFF6200EE`.
- **Dark Theme**: Sophisticated dark-mode scheme, optimized for OLED displays.
- **Card Shadows & Elevation**: Soft, blur-heavy shadows for organic depth and tactile feel.

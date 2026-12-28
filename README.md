# IMSTECH — E-Commerce Web Application (Uganda)

A mobile-first, standalone e-commerce storefront, WhatsApp checkout/repair handoff system, and Firebase-backed Admin Control Panel built for **IMSTECH** in Kampala, Uganda.

## Brand & Contact
- **Brand:** IMSTECH
- **Email:** info@imstechug.com
- **Phone / WhatsApp:** +256 755 517 915 (`https://wa.me/256755517915`)
- **Location:** Kampala, Uganda
- **Currency:** UGX (Ugandan Shillings)
- **Delivery:** Kampala dispatch & nationwide courier delivery across Uganda

## Features
- **Storefront Home:** Announcement bar, deep navy header with search, Account/Wishlist/Cart badges, hero banner, horizontal category strip, Featured Collections, Trending Right Now, live Flash Deals countdown, tech guides, Recommended For You, Customer Reviews, newsletter signup, and MTN MoMo / Airtel Money / Card footer badges.
- **Shop, Brands, Deals, New Arrivals & Product Details:** Sidebar filters (category, price slider, brand checkboxes, rating, availability), sort selector, grid/list toggle, product gallery, specifications & warranty tabs.
- **Checkout (WhatsApp Handoff):** Saves the order to Firestore with a generated `IMS-...` order ID and opens a structured WhatsApp handoff to `+256 755 517 915` with items, UGX total, delivery region, and payment method (MTN Mobile Money / Airtel Money / Card / WhatsApp confirmation).
- **Repair & Report (WhatsApp Handoff):** Simple device model, issue description, and drop-off/courier form that generates an `RPR-...` ticket ID, logs to Firestore, and opens a pre-filled WhatsApp report.
- **Customer Account Dashboard:** Orders history, wishlist, saved addresses, and profile settings.
- **Firebase Admin Control Panel (`/admin`):** Protected by Firebase Auth + role/allowlist check. Manage Products (CRUD + Firebase Storage image upload), Categories, Brands, Flash Deals & Announcement Bar, Orders status updates, Repair/Report submissions log, and Store Settings.

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```
2. (Optional) Configure Firebase:
   - Copy `.env.example` to `.env` and fill in your Firebase project keys.
   - Add admin emails in `VITE_ADMIN_EMAILS`.
   - When `.env` is omitted, the app runs seamlessly in **local demo mode** with seeded electronics data and `localStorage` persistence.
3. Run locally:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```

## Firebase Backend Notes
- **Firestore Collections:** `products`, `categories`, `brands`, `settings` (`store` doc), `users`, `orders`, `repairs`, `newsletter`.
- **Security Rules:** See `firestore.rules` and `storage.rules`.
- **Seeding Data:** After signing in as an admin at `/admin`, click **Seed Sample Electronics Data** in the sidebar to populate Firestore in one batch write.
- **Deploying:**
  ```bash
  npx firebase-tools@latest deploy --only hosting,firestore:rules,storage
  ```

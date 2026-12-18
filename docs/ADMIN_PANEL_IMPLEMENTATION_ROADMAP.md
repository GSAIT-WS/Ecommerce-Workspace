# PURVITA Admin Panel implementation roadmap

## Audit scope and architecture

This audit covers the Admin Panel UI, frontend service modules, Supabase Edge
Functions, and repository migrations, using
[`BACKEND_INTEGRATION_STATUS.md`](BACKEND_INTEGRATION_STATUS.md) and
[`BACKEND_BLUEPRINT_ALIGNMENT.md`](BACKEND_BLUEPRINT_ALIGNMENT.md) as context.
It describes the checked-in code; the deployed Supabase schema, migration
history, and provider configuration still need verification before database
changes.

No listed Admin Panel module is fully connected end-to-end to protected,
production data and operations.

PURVITA owns its own Supabase database and all product, inventory, order,
customer, and shipment state. Customer and admin screens must reuse the same
domain rules and records, with separate authorization. IMS is discontinued.

**Status meanings:** *Implemented* means connected for the stated module
scope; *Partially Implemented* means some backend capability exists, but the
Admin Panel workflow is incomplete or disconnected; *UI Only* means the
visible dashboard feature is prototype/sample state without a connected
backend; *Not Implemented* means no corresponding feature path was found;
*Needs Verification* means repository evidence cannot establish deployed
behavior or source data.

## Module audit

### 1. Dashboard Overview — **UI Only**

- **UI:** `src/pages/AdminDashboardPage.tsx` shows revenue/order cards, low-stock
  alerts, recent orders, best sellers, date ranges, and quick actions.
- **Supabase:** No dashboard query is called. Metrics use `adminOrders`,
  `adminProducts`, and `salesByRange` from `src/data/adminMockData.ts`;
  displayed trends and percentage changes are illustrative.
- **Existing backend:** `ecommerce.orders`, `order_items`, `payment_attempts`,
  `products`, and `stock_levels`; customer order/payment/product endpoints
  exist. There is no admin aggregate/report endpoint.
- **Missing / change needed:** Add a permission-scoped aggregate RPC or Edge
  Function using canonical records, with explicit time range, currency, status,
  and refund definitions. Replace the sample metrics only after their
  definitions match the underlying data.
- **Dependencies:** Orders, payments/refunds, products, inventory, and
  analytics definitions.

### 2. Order Management — **Partially Implemented**

- **UI:** `OrdersPage` provides search, status filter, pagination, details, and
  a status selector. Detail includes an order-items area and tracking
  placeholder.
- **Prototype data:** The mounted source is `demoAdminOrderDataSource` from
  `src/services/adminOrderData.ts`, backed by `adminOrders`. Status updates
  modify React state only. The file's interfaces and `mapEcommerceOrderRows`
  are data-shaping utilities, not a Supabase adapter.
- **Existing backend:** `ecommerce.orders`, `order_items`,
  `order_status_history`, `payment_attempts`; `place_order`, `cancel_order`,
  and `process_payment_webhook` RPCs. Customer functions include
  `place-order`, `list-my-orders`, `get-order-by-id`, and `cancel-order`.
- **Missing / change needed:** A protected admin list/detail service over all
  authorized orders and an audited status-transition endpoint/RPC. Do not use
  customer-only `list-my-orders` for admin access. Preserve order snapshots
  and route every status transition through shared rules; avoid direct
  client-side table updates.
- **Dependencies:** Customer identity, product snapshots, inventory
  reservations, payments/refunds, and shipping.

### 3. Product Management — **Partially Implemented**

- **UI:** Product search/category filter, preview, add/edit/delete forms, price,
  and a stock field appear in `ProductsPage`.
- **Prototype data:** Uses `adminProducts` and component state. The UI itself
  says changes are not saved to a database.
- **Existing backend:** `ecommerce.products`, `categories`, `combos`, and
  `combo_items`; public storefront views/RPCs include
  `public.list_store_products` and `public.get_store_product_by_id`.
  `src/lib/productsApi.ts` reads the storefront catalog; Edge Functions
  `list-products`, `get-product-by-id`, and `list-categories` provide customer
  read paths. Product/category policies allow public reads; historical
  migrations restrict writes to `service_role`.
- **Missing / change needed:** Protected admin create/update/archive
  operations, image/media handling, product validation, and category
  management. Preserve the existing product IDs and storefront response
  contract during migration. Do not let product forms directly write stock
  counts.
- **Dependencies:** Categories, images/storage, inventory availability,
  order-item snapshots, coupons, and content promotions.

### 4. Inventory Management — **Partially Implemented**

- **UI:** There is no separate inventory route. The overview shows sample
  low-stock alerts; the product form exposes a sample stock number.
- **Prototype/backend state:** Admin quantities come from `adminProducts`.
  `ecommerce.stock_levels` has `available_quantity` and
  `reserved_quantity`, but inspected migrations show no movement ledger or
  order-linked reservation table. The legacy `public_read_stock` policy
  permits availability reads; it does not provide an admin mutation workflow.
  Customer checkout performs an availability check only.
- **Existing backend:** `place_order` reads `stock_levels` and returns a legacy
  `ims_reserve_items` payload. The `place-order` Edge Function does not consume
  that payload or reserve/decrement stock. `cancel_order` and
  `process_payment_webhook` return legacy release-item data, but their Edge
  Functions do not release local stock. No admin inventory mutation service
  was found.
- **Missing / change needed:** Verify deployed quantities and reconcile
  opening balances. Add PURVITA-owned inventory movements and reservations
  through forward migrations; use one transactional, idempotent workflow for
  order creation/reservation, cancellation/payment-failure release, and
  fulfillment consumption. Add protected receiving/adjustment/history actions
  and customer availability reads. Do not assume existing quantity values are
  a reliable physical count or simply begin writing `available_quantity`.
- **Dependencies:** Product IDs/SKUs, combos, orders, payment state,
  cancellation, fulfillment, and admin roles. This is a prerequisite for
  reliable order processing and low-stock reporting.

### 5. Customer Management — **Partially Implemented**

- **UI:** Search/filter customer list, repeat/new-customer filters, profile
  modal, totals, and order history are shown.
- **Prototype data:** Uses `adminCustomers` and `adminOrders` from
  `src/data/adminMockData.ts`; the page identifies these as sample records.
- **Existing backend:** Supabase `auth.users`, `ecommerce.customer_profiles`,
  `ecommerce.addresses`, and order records. Profile RPCs include
  `public.get_my_profile` and `public.update_my_profile`; address Edge
  Functions include `get-my-addresses` and address CRUD. `delete-account`
  exists for the customer's own account. Admin RLS read policies for profiles
  and addresses exist.
- **Missing / change needed:** Protected, paginated admin customer search and
  detail over real profiles, addresses, and orders; consistent aggregates;
  support-safe actions and audit records. No admin customer endpoint or
  connected data source was found. Guest cart data is browser-local and is not
  a persisted guest-customer record.
- **Dependencies:** Auth/profile linking, addresses, orders, refunds, and
  privacy/data-retention rules.

### 6. Payment Management — **Partially Implemented**

- **UI:** Payment list, status filters, and transaction detail are present.
- **Prototype data:** `PaymentsPage` uses `adminPayments`; its copy states
  records are mock transactions and not live gateway transactions.
- **Existing backend:** `ecommerce.payment_attempts` with customer/admin read
  policies; Edge Functions `create-payment-intent`, `payment-webhook`,
  `confirm-mock-payment`, and `finalize-cod-order`. Customer checkout wrappers
  are in `src/services/checkoutApi.ts`. A configured production gateway and
  its operational state are **Needs Verification**; the admin UI's mock-data
  label does not establish whether the customer payment provider is live.
- **Missing / change needed:** Protected admin transaction search/detail and
  refund initiation/status synchronization. Reuse payment attempts and
  provider/webhook idempotency; do not store card secrets or invent another
  transaction table. Payment failure must release inventory through the
  canonical reservation workflow.
- **Dependencies:** Orders, provider/webhook configuration, inventory
  reservation lifecycle, refunds/returns, and analytics.

### 7. Shipping & Delivery — **Partially Implemented**

- **UI:** Order details contain a tracking placeholder; status choices include
  shipped/delivered, but changes are demo-local.
- **Existing backend:** `ecommerce.shipment_status` and order tracking columns
  `ims_order_id`/`shipment_number` exist from a legacy external-sync schema.
  `get-order-by-id` reads this table for customer order details. This is not a
  PURVITA-owned shipment update workflow.
- **Missing / change needed:** Add PURVITA-owned shipment/fulfillment records
  linked directly to `ecommerce.orders.id`, shipment events/history, and
  protected admin dispatch/tracking/status operations. Migrate legacy tracking
  data additively and keep customer order detail compatible until the new
  mapping is verified. Carrier integration may be added later without making
  it a separate database/source of truth.
- **Dependencies:** Orders, inventory reservation consumption, customer
  notifications, and returns/refunds.

### 8. Notifications — **UI Only**

- **UI:** Notifications list, unread indicator, mark-read/toggle actions, and
  stock/order alert examples are present.
- **Prototype data:** Uses `adminNotifications` in component state. Read-state
  changes disappear on reload; no notification persistence/delivery backend
  was found.
- **Existing backend:** No notification table, notification Edge Function, or
  notification service was found in the inspected migrations/functions.
- **Missing / change needed:** Define persisted notification preferences,
  recipient/role targeting, delivery status, read state, and event triggers.
  Derive alerts from committed order, inventory, payment, and shipping events;
  do not generate alerts from dashboard sample arrays.
- **Dependencies:** Domain events/outbox, admin/customer roles, inventory,
  orders, payments, shipping, and delivery provider choices.

### 9. Coupons & Discounts — **Partially Implemented**

- **UI:** No coupon or discount management screen/route was found.
- **Existing backend:** `ecommerce.discount_rules` and `ecommerce.coupons`;
  `place_order` validates coupon timing/usage and increments `used_count`.
  `src/services/checkoutApi.ts` sends an optional coupon code. Historical
  migration comments describe these records as externally synchronized;
  PURVITA must own them. Public-read policies exist; no protected admin
  mutation API was found.
- **Missing / change needed:** Admin CRUD/list/activation APIs, usage reporting,
  per-customer limits, atomic usage enforcement under concurrent checkout,
  and validation for applicable products/categories. Do not duplicate the
  tables or bypass checkout's shared pricing logic.
- **Dependencies:** Products/categories, cart/order pricing, checkout
  transactionality, and analytics.

### 10. Website Content Management — **Not Implemented**

- **UI:** No admin page for pages, banners, or promotions was found. Storefront
  content is rendered from frontend code/assets.
- **Existing backend:** No content/banner tables, admin content functions, or
  content service were found in the inspected migrations/functions.
- **Missing / change needed:** If business-managed content is required, define
  a versioned/publishable content model, media storage policy, and public
  storefront read API with admin-only writes. Do not mirror product or coupon
  data into a second CMS structure; promotions should reference canonical
  product/coupon IDs.
- **Dependencies:** Product catalog, discounts, media storage, publish
  scheduling, cache invalidation, and public read security.

### 11. Analytics & Reports — **UI Only**

- **UI:** Date range selector, revenue/order charts, AOV, best sellers, and
  dashboard summary metrics exist.
- **Prototype data:** `AnalyticsPage` uses `salesByRange`, `adminProducts`,
  and generated sample units/revenue. The overview also labels metrics as demo
  data.
- **Existing backend:** Orders, order items, payment attempts, and products
  provide source records. No analytics/reporting RPC or Edge Function was
  found.
- **Missing / change needed:** Define canonical gross/net revenue, paid versus
  cancelled/refunded order treatment, timezone, and date boundaries. Then add
  permission-scoped aggregate RPCs/reports and replace sample calculations.
  Avoid broad client-side scans of personal or payment data.
- **Dependencies:** Correct order/payment/refund states, products, discounts,
  and reliable inventory/sales event history.

### 12. Admin Roles & Security — **Partially Implemented**

- **UI:** Admin login and profile/settings pages exist. There is no role or
  staff-management page. Profile fields, password form, and preferences are
  prototype/local behavior; account deletion explicitly does not change an
  account.
- **Existing backend:** Production admin login checks Supabase Auth and
  `public.is_store_admin()`. Migration `0030_store_admin_authorization.sql`
  uses trusted `app_metadata`; `authenticateAdminRequest` and
  `verify-admin-access` provide an Edge Function admin check. RLS admin
  policies cover selected orders, order items/history, profiles, addresses,
  payments, shipment status, and reviews. Deployed policy/function parity
  with these migrations is **Needs Verification**.
- **Security boundary:** The local test login is guarded by `import.meta.env.DEV`;
  it is not production authorization. The Admin Panel's frontend route guard
  is not a substitute for Edge Function authorization and RLS. Product,
  inventory, coupon, content, and notification mutations need explicit
  server-side authorization before their UI is connected.
- **Missing / change needed:** Least-privilege role design, trusted
  provisioning/revocation, role-change audit trail, session revocation policy,
  and RLS/Edge Function denial tests for every new module. Do not allow
  client-controlled metadata or service-role credentials to grant access.
- **Dependencies:** Cross-cutting prerequisite for every admin read/write;
  depends on orders, products, inventory, customers, and audit requirements.

## Existing shared backend inventory

Reuse these structures rather than creating duplicate customer/admin domains:

| Capability | Existing database structures / functions |
|---|---|
| Catalog | `ecommerce.products`, `categories`, `combos`, `combo_items`; public catalog views and `public.list_store_products` / `public.get_store_product_by_id`; customer read functions `list-products`, `get-product-by-id`, `list-categories`. |
| Inventory | `ecommerce.stock_levels` only; no reservation/movement structures found. Existing `place_order` is availability-check-only, not a complete stock transaction. |
| Cart and checkout | `ecommerce.cart`, `cart_items`; cart Edge Functions; `ecommerce.place_order` RPC and `place-order` Edge Function. `create-online-order` is a second legacy path and should be reconciled before further expansion. |
| Orders | `ecommerce.orders`, `order_items`, `order_status_history`; `list-my-orders`, `get-order-by-id`, `cancel-order`. These are customer-scoped APIs, not a complete admin API. |
| Customers | `ecommerce.customer_profiles`, `addresses`, Supabase Auth; profile RPCs and address Edge Functions. |
| Payments | `ecommerce.payment_attempts`; payment-intent, webhook, mock confirmation, and COD functions. No admin refund workflow found. |
| Shipping | Legacy `ecommerce.shipment_status` plus `orders.shipment_number` and `ims_order_id`; no internal write API. |
| Reviews/bulk requests | `ecommerce.reviews`, `ecommerce.bulk_inquiries`; customer review functions/services and `submit-bulk-inquiry`. No related Admin Panel module was found in scope. |
| Authorization | `public.is_store_admin`, `public.is_ecommerce_customer`, `authenticateAdminRequest`, `verify-admin-access`, and selected RLS policies. |
| Shared frontend boundary | `src/lib/api.ts`, `src/lib/supabaseClient.ts`, `src/lib/productsApi.ts`, and `src/services/{cartApi,checkoutApi,orderApi,addressApi}.ts`. `src/services/adminOrderData.ts` currently mounts a demo source, not a backend adapter. |

## Recommended implementation sequence

1. **Verify deployed state and access boundaries.** Compare deployed migrations,
   RLS, Edge Function configs, and payment provider setup with this repository.
   Identify authorized admin identities and verify legacy rows before
   changing data.
2. **Make catalog/admin product operations real.** Add protected product and
   category writes over the existing catalog tables and preserve the
   storefront read contract. Keep stock edits out of this module.
3. **Implement inventory and order invariants before live order management.**
   Reconcile opening stock; add the PURVITA-owned ledger/reservation model;
   atomically reserve during order creation; release on cancellation/failure;
   consume on fulfillment. Then build admin order list/detail/status APIs on
   the existing order records.
4. **Connect operational views.** Add protected customer search/detail,
   payment read/refund workflows, and shipment management. Reuse customer,
   payment, order, and tracking records; do not create parallel tables for
   existing concepts.
5. **Add commercial/content capabilities.** Build coupon management over
   existing coupon/rule tables; add a content model only if editable content
   is required. Connect notifications to committed domain events.
6. **Replace sample reporting.** Define metrics from canonical orders,
   payments, refunds, and products, then expose bounded aggregate APIs.
7. **Gate every release with integration tests.** Cover customer-to-admin
   visibility, admin-to-customer state changes, RLS and function denial,
   concurrent reservations, retry/idempotency behavior, payment failures,
   cancellation, fulfillment, and migration rollback.

No modules were implemented or changed as part of this audit. Prototype
features should remain clearly labelled until their protected backend paths
exist and are verified.

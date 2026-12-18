# PURVITA independent backend architecture

## Architecture decision

IMS is discontinued and is not an active service, source of truth, or runtime
dependency. PURVITA operates independently on its Supabase project:

```text
Customer website ─┐
                  ├─> src/services/<domain>Api.ts ─> shared API client
Admin Panel ──────┘                                      │
                                                        v
                                         Supabase Edge Functions
                                        shared services + RPCs
                                                        │
                                                        v
                                         PURVITA Supabase database
```

PURVITA owns its product catalog, categories, prices, discounts, coupons,
inventory, reservations, orders, customers, and shipping state. The customer
website and Admin Panel must use the same domain rules and records, with access
controlled by Supabase Auth, Edge Function authorization, and RLS.

The public anon key may be used in the browser. The service-role key remains
server-side only. Customer identity must come from the verified JWT, not a
client-supplied user ID. Admin operations must verify trusted admin
`app_metadata` in the Edge Function and remain constrained by database
authorization.

## Current implementation findings

| Domain | Current state |
|---|---|
| Auth and authorization | Supabase Auth is in use. `is_store_admin` and admin RLS policies exist. Migration `0012_customer_profiles_skip_ims_staff.sql` still excludes users whose legacy `user_type` is `ims_staff`; do not automatically promote those identities to admin. |
| Products and categories | `ecommerce.products` and `ecommerce.categories` back the storefront read path, but migration `0002_product_contract.sql` describes them as externally synced and read-only. Protected PURVITA-owned create/update/archive APIs are not established. |
| Discounts and coupons | Tables and checkout validation exist, but the schema comments/metadata describe them as externally synced. The Admin Panel does not have connected management APIs. |
| Inventory and stock | `ecommerce.stock_levels` has `available_quantity` and `reserved_quantity` and is publicly readable. It has no reservation ledger or movement history in the inspected migrations. Current checkout checks availability but does not atomically reserve or decrement stock. |
| Orders and items | Orders, items, status history, and a transactional order RPC exist. Checkout calls `place_order`. The current RPC returns a legacy `ims_reserve_items` payload; the `place-order` Edge Function does not consume it or perform a stock mutation. |
| Cancellation and payment failure | `cancel_order` and `process_payment_webhook` update order/payment state and return legacy release-item payloads. The current cancellation and webhook Edge Functions do not release inventory in PURVITA's database. |
| Products/admin panel | The Admin Panel still uses local/sample data for product, order, inventory, customer, payment, notification, and analytics views. Those screens are not a connected admin backend. |
| Shipping | `ecommerce.shipment_status` is modeled as an externally synchronized, read-only table. `ecommerce.orders.ims_order_id` and the `get-order-by-id` Edge Function still reference that legacy mapping. No PURVITA-owned shipment update flow was found. |
| Customer and guest identity | Customer Auth/profile/address flows exist. Guest cart data is browser-local; a persistent guest checkout/customer model was not found. |

### IMS reference/dependency audit

- No active IMS API client, IMS environment variable, or IMS Edge Function
  integration was found in the inspected frontend and Edge Function code.
- The runtime reference found is `supabase/functions/get-order-by-id/index.ts`,
  which selects `orders.ims_order_id` and reads the legacy
  `ecommerce.shipment_status` table. This is a database compatibility
  dependency, not an outbound IMS API call.
- `src/lib/productName.ts` contains an `ims` capitalization entry only; it is
  not an integration.
- Historical migrations contain the remaining structural assumptions:
  - `0002_product_contract.sql` defines externally-synced catalog, stock,
    discounts, coupons, and sync/source metadata.
  - `0005_orders.sql` retains `product_external_id`/SKU snapshots.
  - `0006_payments.sql`, `0007_place_order_rpc.sql`,
    `0010_critical_fixes.sql`, `0014_ims_integration.sql`, and
    `0016_is_in_deletion_period.sql` include legacy `ims_*` reservation and
    release payloads. Later migrations replace earlier RPC definitions; the
    deployed database state must be verified before changing any function.
  - `0011_shipment_status.sql` defines the externally synchronized shipment
    table and `orders.ims_order_id`.
  - `0012_customer_profiles_skip_ims_staff.sql` contains legacy auth-role
    handling.
  - Later storefront views/RPCs still depend on `source_slug` and
    `product_external_id`; those are also active compatibility fields.
- Do not rewrite or delete historical migrations. Add forward-only migrations
  after verifying the deployed schema and data.

## Required PURVITA-owned inventory model

The target inventory model should keep one PURVITA database as its source of
truth:

- Product stock state is maintained in PURVITA and exposed to the storefront
  through the existing shared product service/API path.
- Use an append-only `inventory_movements` ledger for receipts, adjustments,
  reservations, releases, and fulfillment consumption.
- Use order-linked `stock_reservations` with explicit states, expiry where
  applicable, and idempotency keys. Do not infer reservations solely from order
  status.
- Make available stock a consistent derived value, e.g.
  `on_hand_quantity - reserved_quantity`; establish the correct opening
  `on_hand_quantity` only after reconciliation. Do not assume the legacy
  `available_quantity + reserved_quantity` is a reliable physical count.
- Reserve stock atomically with order creation using row locks or conditional
  updates in one database transaction. Expand combo contents before reserving,
  and lock products in a stable order to avoid deadlocks.
- On cancellation or payment failure, release a reservation exactly once.
  On fulfillment, consume the reservation and reduce on-hand stock in one
  transaction. A refund alone must not restock goods without an accepted
  physical return.
- Permit customers to read availability, but restrict inventory mutations to
  authorized backend operations and admin roles. Do not grant browser clients
  direct stock-table writes.

## Safe migration plan

This task makes no schema or runtime changes. The following forward migration
sequence is required before PURVITA treats current stock values as authoritative:

1. **Establish a baseline.** Back up the deployed Supabase database. Inventory
   all products, stock rows, orders, order items, shipment rows, coupons, and
   auth metadata. Compare database quantities with a verified PURVITA physical
   count or other explicitly approved opening-balance source. Mark unresolved
   quantities for reconciliation instead of guessing.
2. **Add owned schema without dropping compatibility fields.** Add normalized
   internal product identifiers/fields where needed, an inventory ledger,
   reservation records, and PURVITA-owned shipment/order tracking records.
   Preserve existing product/order UUIDs and historical snapshots. Keep
   `product_external_id`, `source_slug`, `source_*`, `synced_at`,
   `ims_order_id`, and legacy shipment structures until all callers and
   records are migrated.
3. **Backfill and verify.** Backfill internal product identifiers and stock
   opening balances from verified data. Preserve old external identifiers as
   legacy reference values where they help identify historic products/orders.
   Compare row counts, totals, product mappings, order item quantities, and
   shipment mappings; make the migration repeatable and produce an exception
   report for unmapped rows.
4. **Implement one transactional inventory/order workflow.** Replace the
   soft-check-only `place_order` behavior with atomic validation, reservation,
   order/item creation, and cart clearing. Update cancellation and payment
   failure transitions to release reservations idempotently; add fulfillment
   consumption. Keep the existing payment provider/webhook contract intact.
5. **Switch shared consumers.** Update storefront reads, checkout, admin
   product/stock/order actions, and order detail/shipping reads to the
   PURVITA-owned service contracts. Apply customer/admin RLS and test direct
   denial as well as authorized operations.
6. **Observe before cleanup.** Reconcile database counts and logs, test
   concurrent checkout, payment retries, cancellation retries, combos, and
   rollback behavior. Only after no deployed callers remain should a later
   migration remove obsolete sync metadata, `ims_order_id`, legacy shipment
   schema, or old RPC response keys.
7. **Migrate legacy auth metadata explicitly.** Audit `ims_staff` users and
   classify each account using current PURVITA ownership/authorization rules.
   Do not automatically turn former IMS staff into administrators. Update the
   profile trigger only after the account mapping and desired customer/admin
   profile behavior are confirmed.

## Integration rules

1. Keep one Supabase database and one canonical service per domain. Customer
   and admin clients may have different permissions but must share business
   rules and persisted records.
2. Reuse `src/lib/api.ts`, the existing `src/services/` modules, and
   `supabase/functions/_shared/services/`. Add real typed service adapters only
   alongside implemented Edge Functions/RPCs; do not add dummy success APIs.
3. Keep handlers thin and business rules shared. Put multi-row invariants in
   transactional database functions, with explicit idempotency and audit
   records for payment, order, inventory, and shipping transitions.
4. Keep prototype data visibly identified and isolated until its corresponding
   protected backend service is implemented.
5. Treat shipment status as PURVITA-owned state. A future carrier integration
   may provide updates, but must not introduce another inventory/order
   database or become an implicit source of truth.

The Admin Panel and storefront are not yet fully connected: several admin
screens remain local/sample state. The migration plan above establishes how to
connect them to PURVITA's backend without assuming an active external inventory
system or deleting historical data prematurely.

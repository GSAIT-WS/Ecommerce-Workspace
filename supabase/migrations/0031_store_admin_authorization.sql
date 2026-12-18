-- Verifies administrator access from signed Supabase app_metadata.
-- Client-controlled user_metadata must never grant administrator access.
CREATE OR REPLACE FUNCTION public.is_store_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = auth, public
AS $$
  SELECT COALESCE(
    auth.uid() IS NOT NULL
    AND (
      auth.jwt() -> 'app_metadata' ->> 'role' IN ('admin', 'ecommerce_admin')
      OR auth.jwt() -> 'app_metadata' ->> 'user_type' = 'ecommerce_admin'
    ),
    false
  );
$$;

GRANT EXECUTE ON FUNCTION public.is_store_admin() TO authenticated;
REVOKE EXECUTE ON FUNCTION public.is_store_admin() FROM anon;

-- Replace the old JWT "role" policies. In Supabase the regular session role is
-- "authenticated"; app_metadata role/user_type is the actual administrator claim.
DROP POLICY IF EXISTS "admin_select_all_orders" ON ecommerce.orders;
DROP POLICY IF EXISTS "admin_update_all_orders" ON ecommerce.orders;
DROP POLICY IF EXISTS "admin_select_all_order_items" ON ecommerce.order_items;
DROP POLICY IF EXISTS "admin_select_all_order_history" ON ecommerce.order_status_history;
DROP POLICY IF EXISTS "admin_read_all_profiles" ON ecommerce.customer_profiles;
DROP POLICY IF EXISTS "admin_read_all_addresses" ON ecommerce.addresses;
DROP POLICY IF EXISTS "admin_select_all_payments" ON ecommerce.payment_attempts;
DROP POLICY IF EXISTS "admin_select_all_shipment_status" ON ecommerce.shipment_status;
DROP POLICY IF EXISTS "admin_read_all_reviews" ON ecommerce.reviews;
DROP POLICY IF EXISTS "admin_update_review_status" ON ecommerce.reviews;

CREATE POLICY "admin_select_all_orders"
  ON ecommerce.orders FOR SELECT
  USING (public.is_store_admin());

CREATE POLICY "admin_update_all_orders"
  ON ecommerce.orders FOR UPDATE
  USING (public.is_store_admin())
  WITH CHECK (public.is_store_admin());

CREATE POLICY "admin_select_all_order_items"
  ON ecommerce.order_items FOR SELECT
  USING (public.is_store_admin());

CREATE POLICY "admin_select_all_order_history"
  ON ecommerce.order_status_history FOR SELECT
  USING (public.is_store_admin());

CREATE POLICY "admin_read_all_profiles"
  ON ecommerce.customer_profiles FOR SELECT
  USING (public.is_store_admin());

CREATE POLICY "admin_read_all_addresses"
  ON ecommerce.addresses FOR SELECT
  USING (public.is_store_admin());

CREATE POLICY "admin_select_all_payments"
  ON ecommerce.payment_attempts FOR SELECT
  USING (public.is_store_admin());

CREATE POLICY "admin_select_all_shipment_status"
  ON ecommerce.shipment_status FOR SELECT
  USING (public.is_store_admin());

CREATE POLICY "admin_read_all_reviews"
  ON ecommerce.reviews FOR SELECT
  USING (public.is_store_admin());

CREATE POLICY "admin_update_review_status"
  ON ecommerce.reviews FOR UPDATE
  USING (public.is_store_admin())
  WITH CHECK (public.is_store_admin());

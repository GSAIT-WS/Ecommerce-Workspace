-- Add packaging artwork details for the three PURVITA chikki products.
-- Existing IMS sync continues to own the contract columns; packaging_details is
-- ecommerce-owned and is intended to be preserved across later IMS syncs.

ALTER TABLE ecommerce.products
  ADD COLUMN IF NOT EXISTS packaging_details jsonb;

-- Expose the ecommerce-owned packaging details in the storefront view.
CREATE OR REPLACE VIEW public.ecommerce_products AS
SELECT
  p.id,
  p.product_external_id,
  p.name,
  p.description,
  p.price,
  p.compare_at_price,
  p.image_url,
  COALESCE(p.gallery_urls, '{}'::text[]) AS gallery_urls,
  p.category_id,
  c.source_slug AS category_slug,
  p.is_active,
  COALESCE(p.is_in_deletion_period, false) AS is_in_deletion_period,
  p.weight_grams,
  p.packaging_details,
  COALESCE(p.tags, '{}'::text[]) AS tags,
  p.created_at,
  p.updated_at
FROM ecommerce.products p
LEFT JOIN ecommerce.categories c ON c.id = p.category_id
WHERE p.is_active = true
  AND COALESCE(p.is_in_deletion_period, false) = false;

GRANT SELECT ON public.ecommerce_products TO anon, authenticated, service_role;

UPDATE ecommerce.products
SET
  weight_grams = CASE
    WHEN lower(name) LIKE '%kurmura%' THEN 15
    WHEN lower(name) LIKE '%jowar%' OR lower(name) LIKE '%sesame%' THEN 20
    ELSE weight_grams
  END,
  description = CASE
    WHEN lower(name) LIKE '%jowar%' THEN
      'Peanut (47%), Jaggery (35%), Jowar Millet (15%), Liquid glucose, Rice Bran Oil, Rosemary Extract, Salt, and Antioxidant (E300).'
    WHEN lower(name) LIKE '%kurmura%' THEN
      'Jaggery (47%), Jowar Kurmura (24%), Peanut (22%), Liquid Glucose, Rice Bran Oil, Rosemary Extract, Salt, Antioxidant (E300).'
    WHEN lower(name) LIKE '%sesame%' THEN
      'Jaggery (35%), Peanuts (22%), Sesame (18%), Jowar Millet (15%), Liquid glucose, Rice Bran Oil, Rosemary Extract, Salt, and Antioxidant (E300).'
    ELSE description
  END,
  packaging_details = CASE
    WHEN lower(name) LIKE '%jowar%' THEN
      jsonb_build_object(
        'ingredients', 'Peanut (47%), Jaggery (35%), Jowar Millet (15%), Liquid glucose, Rice Bran Oil, Rosemary Extract, Salt, and Antioxidant (E300).',
        'allergen', 'Contains Peanuts.',
        'nutrition', jsonb_build_object(
          'servingSize', '100 g', 'energy', '501.00 kcal', 'protein', '16.29 g',
          'carbohydrates', '53.60 g', 'totalSugars', '30.25 g', 'addedSugars', '22.19 g',
          'totalFat', '24.51 g', 'saturatedFat', '11.32 g', 'unsaturatedFat', '13.19 g',
          'mufa', '10.89 g', 'pufa', '5.28 g', 'cholesterol', '0.00 g',
          'transFat', '0.00 g', 'sodium', '188.30 mg'
        ),
        'storage', 'Store in a cool and dry place. Keep away from direct sunlight and heat.',
        'netWeight', '20 g',
        'mrp', '₹10/-',
        'bestBefore', '4 months from date of manufacture',
        'manufacturer', 'Krunashy Foods',
        'marketer', 'Giri Step Agro Industries Private Limited',
        'fssaiLicences', jsonb_build_array('13622090000685', '10124999000637'),
        'consumerFeedback', 'admin@purvita.in'
      )
    WHEN lower(name) LIKE '%kurmura%' THEN
      jsonb_build_object(
        'ingredients', 'Jaggery (47%), Jowar Kurmura (24%), Peanut (22%), Liquid Glucose, Rice Bran Oil, Rosemary Extract, Salt, Antioxidant (E300).',
        'allergen', 'Contains Peanuts.',
        'nutrition', jsonb_build_object(
          'servingSize', '100 g', 'energy', '468.40 kcal', 'protein', '15.97 g',
          'carbohydrates', '65.59 g', 'totalSugars', '41.22 g', 'addedSugars', '31.39 g',
          'totalFat', '24.51 g', 'saturatedFat', '11.01 g', 'unsaturatedFat', '12.87 g',
          'mufa', '9.59 g', 'pufa', '3.28 g', 'cholesterol', '0.00 g',
          'transFat', '0.00 g', 'sodium', '188.00 mg'
        ),
        'storage', 'Store in a cool and dry place. Keep away from direct sunlight and heat.',
        'netWeight', '15 g',
        'mrp', '₹10/-',
        'bestBefore', '4 months from date of manufacture',
        'manufacturer', 'Krunashy Foods',
        'marketer', 'Giri Step Agro Industries Private Limited',
        'fssaiLicences', jsonb_build_array('13622090000685', '10124999000637'),
        'consumerFeedback', 'admin@purvita.in'
      )
    WHEN lower(name) LIKE '%sesame%' THEN
      jsonb_build_object(
        'ingredients', 'Jaggery (35%), Peanuts (22%), Sesame (18%), Jowar Millet (15%), Liquid glucose, Rice Bran Oil, Rosemary Extract, Salt, and Antioxidant (E300).',
        'allergen', 'Contains Peanuts, Sesame.',
        'nutrition', jsonb_build_object(
          'servingSize', '100 g', 'energy', '497.29 kcal', 'protein', '16.53 g',
          'carbohydrates', '52.29 g', 'totalSugars', '28.84 g', 'addedSugars', '27.69 g',
          'totalFat', '24.49 g', 'saturatedFat', '11.28 g', 'unsaturatedFat', '20.21 g',
          'mufa', '11.79 g', 'pufa', '8.42 g', 'cholesterol', '0.00 g',
          'transFat', '0.00 g', 'sodium', '190.30 mg'
        ),
        'storage', 'Store in a cool and dry place. Keep away from direct sunlight and heat.',
        'netWeight', '20 g',
        'mrp', '₹10/-',
        'bestBefore', '4 months from date of manufacture',
        'manufacturer', 'Krunashy Foods',
        'marketer', 'Giri Step Agro Industries Private Limited',
        'fssaiLicences', jsonb_build_array('13622090000685', '10124999000637'),
        'consumerFeedback', 'admin@purvita.in'
      )
    ELSE packaging_details
  END
WHERE lower(name) LIKE '%jowar%'
   OR lower(name) LIKE '%kurmura%'
   OR lower(name) LIKE '%sesame%';

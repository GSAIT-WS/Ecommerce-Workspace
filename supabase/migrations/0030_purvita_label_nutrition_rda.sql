-- Update the label data of the three PURVITA single-piece chikkis to match
-- the printed back-of-pack labels: ingredients with percentages, allergens,
-- dietary type, and the full per-100 g nutrition table with %RDA per serve.
-- Also corrects the marketer name (0029 had "Giri Step").
--
-- Only the keys below are replaced (jsonb `||`); net weight, MRP, best before,
-- manufacturer, FSSAI licences and consumer feedback from 0029 are kept as
-- they are. Jars are excluded: their label data is not final yet.

UPDATE ecommerce.products
SET
  description = CASE
    WHEN lower(name) LIKE '%jowar%' THEN
      'Peanut (47%), Jaggery (35%), Jowar Millet (13%), Liquid Glucose, Rice Bran Oil, Rosemary Extract, Salt, and Antioxidant (E300).'
    WHEN lower(name) LIKE '%kurmura%' THEN
      'Jaggery (47%), Jowar Kurmura (24%), Peanut (22%), Liquid Glucose, Rice Bran Oil, Rosemary Extract, Salt, and Antioxidant (E300).'
    WHEN lower(name) LIKE '%sesame%' THEN
      'Jaggery (35%), Peanuts (22%), Sesame (18%), Jowar Millet (15%), Liquid Glucose, Isomalt (E953), Rice Bran Oil, Rosemary Extract, Salt, and Antioxidant (E300).'
    ELSE description
  END,
  packaging_details = CASE
    WHEN lower(name) LIKE '%jowar%' THEN
      COALESCE(packaging_details, '{}'::jsonb) || jsonb_build_object(
        'ingredients', 'Peanut (47%), Jaggery (35%), Jowar Millet (13%), Liquid Glucose, Rice Bran Oil, Rosemary Extract, Salt, and Antioxidant (E300).',
        'allergen', 'Contains Peanuts.',
        'dietaryType', 'Vegetarian',
        'marketer', 'Giri Sree Agro Industries Private Limited',
        'nutrition', jsonb_build_object(
          'servingSize', '100 g',
          'energy', '501 kcal',
          'protein', '16.29 g',
          'carbohydrates', '53.80 g',
          'totalSugars', '30.25 g',
          'addedSugars', '22.19 g',
          'totalFat', '24.51 g',
          'saturatedFat', '4.32 g',
          'unsaturatedFat', '20.19 g',
          'mufa', '14.89 g',
          'pufa', '5.29 g',
          'cholesterol', '0.00 g',
          'transFat', '0.00 mg',
          'sodium', '88.30 mg',
          'rda', jsonb_build_object(
            'energy', '5.0%',
            'protein', '5.45%',
            'addedSugars', '8.8%',
            'totalFat', '7.3%',
            'saturatedFat', '3.9%',
            'transFat', '0%',
            'sodium', '0.8%'
          ),
          'rdaNote', '% RDA per serve (20 g), based on a 2000 kcal diet.'
        )
      )
    WHEN lower(name) LIKE '%kurmura%' THEN
      COALESCE(packaging_details, '{}'::jsonb) || jsonb_build_object(
        'ingredients', 'Jaggery (47%), Jowar Kurmura (24%), Peanut (22%), Liquid Glucose, Rice Bran Oil, Rosemary Extract, Salt, and Antioxidant (E300).',
        'allergen', 'Contains Peanuts.',
        'dietaryType', 'Vegetarian',
        'marketer', 'Giri Sree Agro Industries Private Limited',
        'nutrition', jsonb_build_object(
          'servingSize', '100 g',
          'energy', '468.4 kcal',
          'protein', '15.97 g',
          'carbohydrates', '65.39 g',
          'totalSugars', '41.22 g',
          'addedSugars', '31.49 g',
          'totalFat', '24.51 g',
          'saturatedFat', '3.01 g',
          'unsaturatedFat', '12.87 g',
          'mufa', '9.59 g',
          'pufa', '3.28 g',
          'cholesterol', '0.00 g',
          'transFat', '0.00 mg',
          'sodium', '188.10 mg',
          'rda', jsonb_build_object(
            'energy', '3.51%',
            'protein', '3.99%',
            'addedSugars', '9.45%',
            'totalFat', '5.49%',
            'saturatedFat', '2.05%',
            'transFat', '0.00%',
            'sodium', '1.41%'
          ),
          'rdaNote', '% RDA per serve (15 g), based on a 2000 kcal diet.'
        )
      )
    WHEN lower(name) LIKE '%sesame%' THEN
      COALESCE(packaging_details, '{}'::jsonb) || jsonb_build_object(
        'ingredients', 'Jaggery (35%), Peanuts (22%), Sesame (18%), Jowar Millet (15%), Liquid Glucose, Isomalt (E953), Rice Bran Oil, Rosemary Extract, Salt, and Antioxidant (E300).',
        'allergen', 'Contains Peanuts and Sesame.',
        'dietaryType', 'Vegetarian',
        'marketer', 'Giri Sree Agro Industries Private Limited',
        'nutrition', jsonb_build_object(
          'servingSize', '100 g',
          'energy', '497.29 kcal',
          'protein', '16.93 g',
          'carbohydrates', '52.29 g',
          'totalSugars', '29.84 g',
          'addedSugars', '22.69 g',
          'totalFat', '24.49 g',
          'saturatedFat', '4.28 g',
          'unsaturatedFat', '20.21 g',
          'mufa', '11.79 g',
          'pufa', '8.42 g',
          'cholesterol', '0.00 g',
          'transFat', '0.00 mg',
          'sodium', '190.30 mg',
          'rda', jsonb_build_object(
            'energy', '4.9%',
            'protein', '5.6%',
            'addedSugars', '9.0%',
            'totalFat', '7.3%',
            'saturatedFat', '3.8%',
            'transFat', '0%'
          ),
          'rdaNote', '% RDA per serve (20 g), based on a 2000 kcal diet.'
        )
      )
    ELSE packaging_details
  END
WHERE (lower(name) LIKE '%jowar%'
    OR lower(name) LIKE '%kurmura%'
    OR lower(name) LIKE '%sesame%')
  AND lower(name) NOT LIKE '%jar%';

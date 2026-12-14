# Left to do: frontend claim clean-up

Scope: frontend copy only. Each item lists the file and line where the text lived when this list was written.

> **Status update:** the trust badges "Natural / No preservatives", "Fast Delivery / Within 2-3 days" and "Quality Assured / FSSAI certified" have been **removed from every page**: product page, cart, login/signup, Profile → About ("Natural Ingredients" and "Quality Certified" cards), Shipping Info ("Fast Delivery" tile) and the search "No Preservatives" chip.
> That completes items **1, 2.1–2.3, 2.5, 3 and 4.1–4.2** below (the text was removed rather than reworded, so line numbers in those rows no longer apply).
> Item **4.3** is also done: the Help Center FAQ "Are your products certified?" was removed entirely (its answer claimed FSSAI certification and "certified organic farms").
> **Claims sweep (FSSAI Advertising & Claims):** item 2.4 and the "Naturally sweet" note are done; the remaining "100%" wording in the privacy pages is gone; "High Protein", "Low Sugar", "Sugar Free", "Rich in Fiber/Iron", "Gluten-Free" and protein-content claims were removed from the product page, search/category filters and search overlay; DB product tags with these claims (plus "Vegan" / "No Added Sugar") are hidden in `src/lib/productsApi.ts`.

## Open decisions (claims sweep)
- [ ] **Lab reports:** confirm whether lab reports exist for High Protein / Low Sugar / Sugar Free / Rich in Fiber / Rich in Iron / Gluten-Free. If yes, the filters and tag patterns can be restored (see comments in `ProductFilters.tsx` and `productsApi.ts`).
- [ ] **Not in the list but similar health claims, still live:** ~~"Keto Friendly" and "Diabetic Friendly" filters~~ (removed, along with the whole "Diet Type" filter group), ~~"No Artificial Sweeteners" (product page highlights)~~ (removed), ~~"Delivered in 24 Hours" (login screen)~~ (changed to "Delivered in 2-3 Days"), ~~"The ultimate superfood bar" (offers), "guilt-free munching" / "Nutrient-rich superfoods" (`CategoryPage.tsx`)~~ (removed), ~~"Power-packed nutrition bars with 20g+ protein" (Protein Bars category subtitle)~~ (removed). **All items here are done.**
- [x] **Preferences page:** all dietary toggles removed (High Protein, Low Sugar, Gluten Free, Keto Friendly, No Preservatives, Organic, Diabetic Friendly). The page is kept and shows "Updated soon" (the Profile page link says the same).
- [ ] **FSSAI licence number / logo:** no neutral regulatory section or footer currently shows them (the product page regulatory section was removed). Decide where they should appear.
- [ ] **Graphics to update manually:** see the asset list below.

### Assets to check / update manually
- `src/assets/trending-sugarfree.jpg`: the *filename* implies "Sugar Free". It is no longer used in search; it is still used as an admin mock image (`src/data/adminMockData.ts:4`). The image itself shows no text. Rename or replace.
- `src/assets/product_images/product_banner_1.jpeg`, `banner_jowar_chikki.jpeg`, `banner_krumura_chikki.jpeg`, `banner_seseme_chikki_img.jpeg` (homepage hero): each pack has 4 small round icon badges that are unreadable at web size. Check against the original pack artwork for "Vegan", "No Added Sugar", "Gluten Free", "High Protein", "100%" etc.
- `src/assets/offer-slide-1.jpg` ("Peanut Millet **Protein**", "PREMIUM" seal), `offer-slide-2.jpg` ("Millet **Energy** Bar"), `offer-slide-3.jpg` ("Coconut **Energy** Bar", "Premium Food" seal), `offer-slide-4.jpg` ("Super Seeds Bar", "Launch Offer", "Premium" text): AI-generated with garbled text and protein / energy / premium claims. Used in `OffersSection.tsx`. Replace.
- Unused but in the repo: `offer-banner.jpg` ("**Healthy** Food Combo Deal", "Indigrain **PROTEIN BAR**", other brands' packs), `hero-slide-3.jpg`, `hero-slide-4.jpg` ("Premium Super Seeds Bar"), `hero-banner.jpg`. Delete or replace.

---

## 1. Remove "100%" claims across the website ✅ DONE

"100%" has been removed from all four tags. Items 1.1–1.3 now read "Natural" / "Natural Ingredients" and still need item 2 (→ "Made with natural ingredients").

| # | File | Was | Now |
|---|------|-----|-----|
| 1.1 | [src/pages/CartPage.tsx:14](src/pages/CartPage.tsx#L14) | `100% Natural` (cart trust badge) | `Natural`: see 2.1 |
| 1.2 | [src/pages/ProductDetailPage.tsx:525](src/pages/ProductDetailPage.tsx#L525) | `100% Natural` (product page badge) | `Natural`: see 2.2 |
| 1.3 | [src/components/auth/AuthGateway.tsx:36](src/components/auth/AuthGateway.tsx#L36) | `100% Natural Ingredients` (login/signup screen) | `Natural Ingredients`: see 2.3 |
| 1.4 | [src/pages/PaymentPage.tsx:420](src/pages/PaymentPage.tsx#L420) | `100% Secure Payment` | `Secure Payment` ✅ |

**To decide (not marketing claims):** these are privacy-policy disclaimers that say the *opposite* of a claim. Keep them as they are, or rephrase without "100%":
- [src/pages/PrivacyPolicyPage.tsx:56](src/pages/PrivacyPolicyPage.tsx#L56): "...no method of transmission over the internet is 100% secure."
- [src/pages/profile/PrivacyPage.tsx:76](src/pages/profile/PrivacyPage.tsx#L76): "...100% secure."

> Other "100%" matches in the code are CSS values (widths, gradients, colours) and chart sizes. They are not visible text, so leave them alone.

---

## 2. Replace the standalone "Natural" claim with "Made with natural ingredients"

| # | File | Current text | Action |
|---|------|--------------|--------|
| 2.1 | [src/pages/CartPage.tsx:14](src/pages/CartPage.tsx#L14) | `Natural` | → **"Made with natural ingredients"** |
| 2.2 | [src/pages/ProductDetailPage.tsx:525](src/pages/ProductDetailPage.tsx#L525) | `Natural` | → **"Made with natural ingredients"** |
| 2.3 | [src/components/auth/AuthGateway.tsx:36](src/components/auth/AuthGateway.tsx#L36) | `Natural Ingredients` | → **"Made with natural ingredients"** |
| 2.4 | [src/pages/ProductDetailPage.tsx:51](src/pages/ProductDetailPage.tsx#L51) | Subtitle `High Protein \| Low Sugar \| Natural Ingredients` | → `... \| Made with natural ingredients` |
| 2.5 | [src/pages/profile/AboutPage.tsx:20](src/pages/profile/AboutPage.tsx#L20) | Card title `Natural Ingredients` | → **"Made with natural ingredients"** |

**To review (wording judgement):**
- [src/components/OffersSection.tsx:36](src/components/OffersSection.tsx#L36): "Naturally sweet & energizing." This is a natural claim in adverb form; consider rewording.
- [src/pages/profile/AboutPage.tsx:22](src/pages/profile/AboutPage.tsx#L22): "...from **certified organic farms** across India." This is an unverified certification claim, the same kind of claim as FSSAI. Consider removing.

**Fine as they are (ingredient descriptions or internal code, not claims):**
- [src/pages/ProductDetailPage.tsx:53](src/pages/ProductDetailPage.tsx#L53): "natural jaggery" (ingredient)
- [src/components/SearchOverlay.tsx:36](src/components/SearchOverlay.tsx#L36): internal filter key `"natural"`
- [src/data/products.ts:14](src/data/products.ts#L14): search keyword list

---

## 3. Remove "Quality Assured"

| # | File | Current text | Action |
|---|------|--------------|--------|
| 3.1 | [src/pages/ProductDetailPage.tsx:543](src/pages/ProductDetailPage.tsx#L543) | `Quality Assured` badge (shield icon) | Remove the whole badge block (lines ~538-546); it also contains the FSSAI line (4.1) |
| 3.2 | [src/components/auth/AuthGateway.tsx:39](src/components/auth/AuthGateway.tsx#L39) | `Safe & Quality Assured` | Remove the item |
| 3.3 | [src/pages/profile/AboutPage.tsx:25-28](src/pages/profile/AboutPage.tsx#L25-L28) | Card `Quality Certified` | Remove the card (a variant of the same claim, and it contains FSSAI text, see 4.2) |

---

## 4. Remove "FSSAI Certified"

| # | File | Current text | Action |
|---|------|--------------|--------|
| 4.1 | [src/pages/ProductDetailPage.tsx:544](src/pages/ProductDetailPage.tsx#L544) | `FSSAI certified` | Remove (goes with 3.1) |
| 4.2 | [src/pages/profile/AboutPage.tsx:28](src/pages/profile/AboutPage.tsx#L28) | "All products are FSSAI certified and undergo rigorous quality testing." | Remove (goes with 3.3) |
| 4.3 | [src/data/user.ts:147-150](src/data/user.ts#L147-L150) **(mock data)** | FAQ "Are your products certified?" → "Yes, all our products are FSSAI certified... certified organic farms." | Remove or rewrite this FAQ. It is shown in the Help Center ([HelpCenterPage.tsx:93](src/pages/profile/HelpCenterPage.tsx#L93)). |

**Leave as is:** [src/lib/productName.ts:2](src/lib/productName.ts#L2) and its test just turn the word "fssai" into upper case in product names. They aren't a claim.

---

## Mockups / mock data: findings

- **Mock data:** the only hit is **4.3** above: the FAQ in `src/data/user.ts` claims FSSAI certification and "certified organic farms". The admin mock data (`src/data/adminMockData.ts`) and the other mock files have no matching claims.
- **Image mockups:** I checked every banner and slide by eye. None shows "100%", "Natural", "Quality Assured" or "FSSAI" in readable text. Still to confirm:
  - **Chikki pack mockups:** `src/assets/product_images/product_banner_1.jpeg`, `banner_jowar_chikki.jpeg`, `banner_krumura_chikki.jpeg`, `banner_seseme_chikki_img.jpeg` (used in the homepage hero). Each pack has a row of 4 small round icon badges whose text is too small to read at web size. **Check against the original pack artwork** to see whether any badge says "100%", "Natural", etc.
  - Each pack also shows the green **veg symbol**, which is fine. It is not an FSSAI claim.
- **Not asked, but worth knowing:** the offer slides used in `OffersSection.tsx` (`offer-slide-1..4.jpg`) are AI-generated images with **garbled text** (e.g. "Vengnes Premortis Food Fresonse", "Ucicounted sale"). `offer-slide-4.jpg` also shows **other brands' packaging**. Consider replacing them. `hero-slide-1..4`, `hero-banner.jpg` and `offer-banner.jpg` are not used by any code.

---

## After the changes
- [ ] Search again: `grep -rniE "100 ?%|quality assur|fssai|\bnatural\b" src` should only return the items listed under "Leave as is" / "Fine as they are".
- [ ] Update any tests that check this copy, then run `npm test`.
- [ ] Check the cart, product detail, login/signup, payment, profile → About, and Help Center pages in both light and dark mode.

---

## Note: FSSAI *licence number* vs "FSSAI certified" claim
Item 4 removes the marketing claim "FSSAI certified". That is different from the **FSSAI licence number** and the other mandatory label details (ingredients, nutrition, net quantity, allergens, shelf life, manufacturer name and address), which e-commerce product pages are expected to show under the FSSAI (Labelling and Display) Regulations, 2020.

- [ ] **Open decision:** the "Mandatory Product Regulatory Information" section was removed from the product page on request. The product page currently shows **no** ingredients, nutrition, allergen or manufacturer information. Confirm with whoever handles compliance how this will be shown. The per-SKU fields are still in `src/data/productRegulatoryInfo.ts`, ready to fill in and display again.

---

# FSSAI e-commerce compliance analysis (12 Dec 2026)

Scope: what the storefront shows today, checked against the rules that apply to food sold online in India. **This is an engineering review, not legal advice.** Have a food-regulatory consultant confirm the final list, especially the items marked *(verify)*.

Rules referred to:
- **L&D 2020**: FSS (Labelling and Display) Regulations, 2020: mandatory label particulars, and the requirement that e-commerce platforms show them *before sale* (except batch/lot no., date of manufacture/packing and best-before/expiry date, which come with the delivered pack).
- **A&C 2018**: FSS (Advertising and Claims) Regulations, 2018: nutrition/health claims, and restricted words such as *natural, fresh, original, traditional, authentic, genuine, real, pure, premium, finest, best*.
- **FSSAI e-commerce guidance**: e-commerce FBO licensing, seller licences, and remaining shelf life at delivery (commonly cited as at least 30% or 45 days before expiry) *(verify current advisory)*.
- Not FSSAI, but they cover the same product page: **Legal Metrology (Packaged Commodities) Rules, 2011** (e-commerce declarations: manufacturer/packer name and address, net quantity, MRP, consumer care, country of origin) and **Consumer Protection (E-Commerce) Rules, 2020** (seller identity, grievance officer, no misleading reviews/ratings).

## 🔴 Critical: false or missing mandatory information

| # | Issue | Where | Rule | Fix |
|---|-------|-------|------|-----|
| C1 ✅ | ~~**Invented nutrition values shown to shoppers.**~~ **Done:** the "Protein" / "Calories" cells, their "12g" / "180 kcal" defaults and the weight-based calculation have been removed; a test stops them coming back. | `src/lib/productsApi.ts`, `src/components/ProductListCard.tsx` | L&D 2020, A&C 2018 | Later: show real values from the label data only. |
| C2 | **No mandatory label information on any product page.** Ingredients (descending order), nutrition table (per 100 g + per serve, %RDA), veg/non-veg symbol, allergen declaration (peanut is a listed allergen; declare sesame if the label does), net quantity, storage/best-before instructions, manufacturer/marketer name + full address + FSSAI licence no.: none are shown since the regulatory section was removed. | Product page | L&D 2020 (e-commerce), Legal Metrology | Fill `src/data/productRegulatoryInfo.ts` from the approved labels and show it again on the product page (section or tab). |
| C3 | **Label photos missing.** No back/side label images, so shoppers can't read the pack either. | `labelImages` in `src/data/productRegulatoryInfo.ts` | L&D 2020 (e-commerce) *(verify image requirement)* | Upload front/back/side photos per SKU; the gallery already supports them. |
| C4 | **No seller identity or grievance contact anywhere.** No legal entity name, registered address, FSSAI licence no., customer-care details or grievance officer. The company address was also removed from the Contact page on request. | Footer, Contact page | Consumer Protection (E-Commerce) Rules 2020, Legal Metrology, FSSAI e-commerce guidance | Add a neutral "Legal / Regulatory" block (footer or Contact page): legal name, registered address, FSSAI licence no., customer care, grievance officer name/contact. **Revisit the "remove address" decision; the rules expect it.** |
| C5 | **Offer banners advertise products that may not exist.** "Peanut Millet Protein Bar", "Sesame Millet Energy Bar", "Coconut Millet Bar", "Super Seeds Bar"; the catalogue is chikkis/jars/packs. The banner images are AI-generated with garbled text and other brands' packs. | `src/components/OffersSection.tsx:17-48`, `src/assets/offer-slide-1..4.jpg` | A&C 2018 (misleading advertisement), Consumer Protection Act | Replace with real PURVITA products, real pack photos and real offers. |

## 🟠 High: claims that need substantiation or rewording

| # | Issue | Where | Rule | Fix |
|---|-------|-------|------|-----|
| H1 | **"Protein" positioning on chikki products.** "Protein Bars" category, breadcrumb on every product page, "your daily protein fix", "Protein bars" search, "multigrain protein bars … nutrition products that fuel your active lifestyle". Using "protein" in a name or category acts as a protein claim (A&C Schedule I thresholds). | `src/data/categories.ts:7`, `src/pages/CategoryPage.tsx:22-24`, `src/pages/ProductDetailPage.tsx:296` breadcrumb (hardcoded "Protein Bars"), `src/components/OffersSection.tsx:19-20`, `src/components/SearchOverlay.tsx:25,36,46,169`, `src/pages/SearchPage.tsx:137`, `src/pages/profile/AboutPage.tsx:68-70`, `src/pages/AboutPage.tsx:80` | A&C 2018 | Rename the category (e.g. "Chikki & Bars"), make the breadcrumb use the product's real category, and drop "protein" wording unless the lab report meets the "source of"/"high in" protein conditions. |
| H2 | **"Healthy" / health claims.** "Healthy Foods" category, "healthy snacking journey", "Healthy Snacking, Redefined", "Health First… your health as our top priority", "supporting healthier lifestyles with the goodness of fibre and protein", "Explore Healthy Snacks", "preparing your healthy snacks", "Health & Nutrition" search heading. | `src/data/categories.ts:9`, `src/pages/CategoryPage.tsx:30-31`, `src/components/auth/AuthGateway.tsx:256`, `src/pages/profile/AboutPage.tsx:14-22,54-70`, `src/pages/AboutPage.tsx:80`, `src/pages/CartPage.tsx:230-236`, `src/pages/OrderConfirmationPage.tsx:123`, `src/components/SearchOverlay.tsx:27,37,286` | A&C 2018 (health claims need scientific substantiation) | Use neutral wording ("snacks", "chikki", "millet snacks"); remove "fibre and protein" benefit statements unless substantiated. |
| H3 | **"Traditional"** is a restricted word (generally: recipe or process in use for a long, defined period, commonly cited as 30+ years) *(verify condition)*. | `src/components/HeroSection.tsx:23,34,37,48,62,65`, `src/components/Footer.tsx:40`, `src/components/TrustSection.tsx:17`, `src/data/productDescriptions.ts:14-41`, `src/pages/AboutPage.tsx:74` | A&C 2018 | Keep only if the recipe meets the condition (and keep proof); otherwise use "classic" / "familiar chikki". |
| H4 | **"Fresh"**: "delivered fresh to your door"; "A fresh perspective". | `src/components/auth/AuthGateway.tsx:330`, `src/pages/AboutPage.tsx:14,70` | A&C 2018 ("fresh" is restricted for processed foods) | Remove "fresh" for the product; "fresh perspective" (not about food) is lower risk. |
| H5 | **"Nutritious", "packed with nutrition", "wholesome", "goodness of…"** as product descriptors. | `src/components/auth/AuthGateway.tsx:330`, `src/components/OffersSection.tsx:28`, `src/data/productDescriptions.ts:14-41` ("nutritious sesame seeds", "nutritious jaggery", "wholesome jowar"), `src/pages/CartPage.tsx:230`, `src/pages/CategoryPage.tsx:28`, `src/pages/AdminLoginPage.tsx:89` | A&C 2018 (implied nutrition claims) | Replace with factual descriptions (ingredients, texture, taste). |
| H6 | **"Energy" / "energizing"**: "Sesame Millet Energy Bar", "Sweet & energizing", "power" search keyword. | `src/components/OffersSection.tsx:27,36`, `src/data/products.ts:12` | A&C 2018 (implied claim) | Remove unless substantiated. |
| H7 | **QUID (quantity of emphasised ingredients).** Product names emphasise jowar, sesame, kurmura and peanut, so the label/product page must declare their percentage. | Product names; `ingredients[].percentage` in `src/data/productRegulatoryInfo.ts` | L&D 2020 | Fill percentages from the label. |

## 🟡 Medium: consistency and supporting requirements

| # | Issue | Where | Fix |
|---|-------|-------|-----|
| M1 ✅ | ~~**Fake 4.5★ rating on every product**~~ **Done:** the hardcoded rating and the list-card stars are removed, along with the "Top Rated" / "Rating" sorts and the "Customer Rating" / "Minimum Rating" filters that relied on it. The product page now calculates its rating from real reviews only. Also done: the hardcoded "Diet" / "Pack" values. | `src/lib/productsApi.ts`, `ProductListCard.tsx`, `ProductCard.tsx`, `productSections.ts`, `SearchPage.tsx`, `CategoryPage.tsx`, `ProductFilters.tsx`, `ProductDetailPage.tsx` | Add sorting / filtering by rating back only once real reviews are connected. |
| M2 | **"Delivered in 2-3 Days"** (login screen) is true only for metro cities; Shipping Info says Tier 2 is 4-5 days and Tier 3 is 5-7 days. | `src/components/auth/AuthGateway.tsx:36`, `src/pages/ShippingInfoPage.tsx:56-58` | Say "Delivery in 2-7 days" or "2-3 days in metro cities". |
| M3 | **Shelf life at delivery.** No process or UI guarantees minimum remaining shelf life at dispatch. | Order fulfilment (backend/ops) | Add a dispatch rule (e.g. ≥30% shelf life or ≥45 days) *(verify current FSSAI advisory)*; optionally state it on Shipping Info. |
| M4 | **MRP, net quantity and price per unit** should be clear on product and cart pages (Legal Metrology). The product page shows price and strike-through only. | `src/pages/ProductDetailPage.tsx` | Label the price "MRP ₹… (incl. of all taxes)"; show net quantity near the price. |
| M5 | **Combo/assorted packs** must show the label details of each item inside, plus pack-level net quantity. | Discovery/Variety/Family packs, jars | Already modelled in `productRegulatoryInfo.ts` (`components`); fill in and display. |
| M6 | **"Made in India" badge** on the cart page: fine if true; country of origin is a required e-commerce declaration anyway. | `src/pages/CartPage.tsx:15` | Keep; also show "Country of origin: India" in the product info. |
| M7 | **"Premium" / "Original"** appear in mock order data ("250g • Premium", "Pack of 12 • Original") and in offer images. | `src/data/orders.ts:111,119`, offer images | Remove from sample data; replace images. |
| M8 | **Old mock product names** with claims ("Ragi Energy Bites", "Peanut Butter Protein Bar", "Healthy Trail Mix") in sample order/admin data. | `src/data/orders.ts`, `src/data/adminMockData.ts` | Replace with real SKUs or neutral names before any demo. |

## 🟢 Already done (this clean-up)
- Removed "100%", standalone "Natural" (now "Made from natural ingredients"), "Quality Assured", "FSSAI certified" (badges, About cards, FAQ), "No Added Sugar" / "Vegan" tags, "High Protein", "Low Sugar", "Sugar Free", "Rich in Fiber/Iron", "Gluten-Free", "Keto/Diabetic Friendly", "No Artificial Sweeteners", "superfood", "guilt-free", "20g+ protein", "15g protein".
- DB product tags with those claims are hidden (`src/lib/productsApi.ts`).
- Fake reviews and review counts removed (uncommitted work already in the tree).
- Product gallery supports front/back/side label photos (`src/components/product/ProductGallery.tsx`).
- Per-SKU label data structure ready (`src/data/productRegulatoryInfo.ts`).

## Suggested order
1. ~~**C1** (invented nutrition values)~~ ✅ done.
2. **C5, H1**: offer banners and "protein" positioning (visible on the homepage and every product page).
3. **C2, C3, H7, M5**: collect approved labels and photos per SKU, fill the data file, show the info on the product page.
4. **C4**: legal/regulatory block in the footer or Contact page.
5. **H2–H6**: copy pass for healthy / traditional / fresh / nutritious / energy.
6. **M1–M8**: clean-up.

---

## Jars and combos: pending before they can go on sale (review 14 Dec 2026)

**Status:** jars and combos are marked **"Coming soon"**:
- On the home page and shop sections, their cards show a "Coming soon" label instead of a photo.
- Add to cart and checkout are blocked.
- Their product pages stay reachable, but the **Nutrition** and **Ingredients** tabs show "Coming soon" instead of label data (`src/pages/ProductDetailPage.tsx`, `infoComingSoon`).

To launch a section, set `comingSoon: false` for it in `src/lib/productSections.ts` once the items below are done.

### Findings (live product data, read-only check)
- The live database has **no `packaging_details`** for any product. Migrations `0028`–`0030` are **not applied**, and the deployed `list-products` function doesn't return label data. All label info therefore comes from `src/data/purvitaPackagingDetails.ts`, which matches products **by flavour word** in the name or SKU.
- **Jars** (Jowar PJS-500, Kurmura KPJ, Sesame SPJ-989, ₹500 each) were matched to the **single chikki** label:
  - ❌ **Wrong:** Net Weight 20 g (Kurmura jar: 15 g) and MRP ₹10/- on a ₹500 jar.
  - ⚠️ **Not verified against a jar label:**
    - ingredients, nutrition per 100 g, allergens and "Vegetarian" (correct only if the jar holds the same chikkis)
    - best before 4 months and storage
    - "50 pieces"
- **Combos** (Discovery PDP-189 ₹60 / 6 pcs, Variety PVP-120 ₹120 / 12 pcs, Family & Sharing FSP-300 ₹300 / 30 pcs):
  - ❌ **Missing:** no ingredients, allergen line, veg symbol, net weight, best before or MRP.
  - ✅ Piece counts and prices agree (₹10/piece, equal numbers of each flavour).

### To do
- [ ] **Jars:** get the jar label, at least net weight, MRP, best before and storage. Confirm the contents are the same chikkis (so ingredients and nutrition per 100 g carry over) and that it holds 50 pieces.
- [ ] **Jars:** add jar-specific pack details (separate entries in `purvitaPackagingDetails.ts`, or `packaging_details` in the DB) so jars stop falling back to the single-chikki data.
- [ ] **Combos:** confirm box net weight, MRP, best before and whether the box has its own label.
- [ ] **Combos:** show each included chikki's ingredients and nutrition, plus a combined allergen line ("Contains Peanuts and Sesame", since every combo includes Sesame chikki) and the veg symbol.
- [ ] **Copy:** jar descriptions in `src/data/productDescriptions.ts` use "nutritious sesame seeds" (Sesame jar) and "wholesome jowar millet" (Jowar jar). Reword (see H5).
- [ ] **All products:** the shared highlights "Made from natural ingredients" / "Made with Ancient Indian Grains" (`ProductDetailPage.tsx`, `productDetails.default`). Sesame chikki contains Isomalt (E953) and all chikkis contain antioxidant E300, so confirm "Made from natural ingredients" is acceptable.
- [ ] **Backend:** apply migrations `0028`–`0030` and redeploy `list-products` / `get-product-by-id` so label data can be served from the DB. **Before applying `0029`:** its `WHERE` clause also matches the **jars** (it sets weight 20 g and the single-chikki description on them). Exclude jars first, as `0030` does.
- [ ] **Sesame chikki:** add the polyol warning required for Isomalt (e.g. "Polyols may have laxative effects") if it is on the printed pack.
- [ ] **Sesame chikki:** confirm the sodium %RDA from the pack (currently blank; the per-serve calculation gives 1.9%).
- [ ] **Kurmura chikki:** saturated + unsaturated fat (3.01 + 12.87 = 15.88 g) does not equal total fat (24.51 g) on the label. Check with the label designer.

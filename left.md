# Left to do: frontend claim clean-up

Scope: frontend copy only. Each item lists the file and line where the text lived when this list was written.

> **Status update:** the trust badges "Natural / No preservatives", "Fast Delivery / Within 2-3 days" and "Quality Assured / FSSAI certified" have been **removed from every page**: product page, cart, login/signup, Profile → About ("Natural Ingredients" and "Quality Certified" cards), Shipping Info ("Fast Delivery" tile) and the search "No Preservatives" chip.
> That completes items **1, 2.1–2.3, 2.5, 3 and 4.1–4.2** below (the text was removed rather than reworded, so line numbers in those rows no longer apply).
> Item **4.3** is also done: the Help Center FAQ "Are your products certified?" was removed entirely (its answer claimed FSSAI certification and "certified organic farms").
> **Claims sweep (FSSAI Advertising & Claims):** item 2.4 and the "Naturally sweet" note are done; the remaining "100%" wording in the privacy pages is gone; "High Protein", "Low Sugar", "Sugar Free", "Rich in Fiber/Iron", "Gluten-Free" and protein-content claims were removed from the product page, search/category filters and search overlay; DB product tags with these claims (plus "Vegan" / "No Added Sugar") are hidden in `src/lib/productsApi.ts`.

## Open decisions (claims sweep)
- [ ] **Lab reports:** confirm whether lab reports exist for High Protein / Low Sugar / Sugar Free / Rich in Fiber / Rich in Iron / Gluten-Free. If yes, the filters and tag patterns can be restored (see comments in `ProductFilters.tsx` and `productsApi.ts`).
- [ ] **Not in the list but similar health claims, still live:** ~~"Keto Friendly" and "Diabetic Friendly" filters~~ (removed, along with the whole "Diet Type" filter group), ~~"No Artificial Sweeteners" (product page highlights)~~ (removed), "Delivered in 24 Hours" (login screen, contradicts the 2–3 days on Shipping Info), "The ultimate superfood bar" (offers), "guilt-free munching" / "Nutrient-rich superfoods" (`CategoryPage.tsx`).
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

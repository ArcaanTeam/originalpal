# Admin shell and catalog acceptance

The staff sign-in uses the existing username and password flow. Admin pages share an RTL desktop sidebar and a mobile drawer that closes on navigation or Escape. Navigation uses the same permission requirements as the protected routes. Each entry has an icon, and the account trigger uses a fixed user icon. The mobile drawer enters from the right and exits toward the same edge. The restricted account in the Docker preview can exercise the denial path using the credentials in the README.

## Catalog workflows

- Search **Products** by name, SKU, or slug and filter by publication status. Create a draft from **Products**. Edit its base price, SKU, description, cover, and publication status from the main form. Open **Catalog details** to manage its brand, ordered gallery, filterable attributes, and additional variants. The separate SEO form controls the product’s title, description, and indexing.
- The private preview shows the saved gallery, brand, attributes, and variant prices. Categories retain their existing hierarchy and product assignment workflow. Brands have their own directory and can be created or renamed. The attribute directory links to the product that owns each value.
- New variants start with zero inventory. Adjust stock under **Inventory** with a signed quantity and reason. Each adjustment records the authenticated staff actor and resulting balance. Storefront search considers a product in stock when any variant is purchasable. The product and checkout use the selected variant’s SKU and price.

Catalog details and brands use Server Actions and require `products:manage` for both reads and writes. The catalog action updates the gallery, attributes, brand assignment, and variants in one transaction. If another editor saved a newer version, the form asks the staff member to refresh. Existing variant IDs remain attached to their inventory and order records. Galleries accept internal image paths and HTTPS image URLs with alt text. The release uses the current PostgreSQL schema.

The seed includes published, draft, archived, and out-of-stock products, brands, attributes, gallery photos, and an inventory receipt with an actor and reason. The gallery, attribute, and brand fixtures are applied once so startup preserves staff edits and removals. The standalone preview staff login is a `Member` without catalog permissions.

## Verification

The production preview built and started successfully. Four Playwright checks passed with two viewport-specific skips. They covered mobile drawer keyboard behavior, restricted staff denial on both viewports, and a draft that became searchable by brand, attribute, and stock status after publication and an inventory adjustment. Checkout quoted the selected variant at 3,900,000 toman. Repeat seeding preserved the catalog and inventory fingerprints.

## Reviewer workflow updates

Catalog image fields offer searchable library selection and device uploads. The preview library includes the seeded product photos. Uploads use `POST /api/admin/catalog-media` with a multipart `image` field. Both upload and library listing require catalog or content management permission. The endpoint returns the generated URL and display label. Invalid uploads return 400, oversized images return 413, and unsupported images return 422. The public image route serves only files from this library. Main product photos and gallery photos retain separate, required alt text when attached to a product.

Category assignments, coupon eligibility, inventory adjustments, and related customer orders submit their existing record keys through searchable selectors. Coupon product lookup also matches the product ID shown in the Products table. Category deletion requires catalog permission and returns a conflict while a child category or coupon depends on the category.

The **Homepage banners** page exposes the existing seeded promotions for editing and supports creating and disabling banners. The storefront keeps using the persisted display order and publication window.

The updated seeded preview passed 12 desktop and four mobile Playwright checks. These exercised draft publication, SKU lookup for stock adjustments, gallery selection, uploaded image access without a staff session, banner listing, variant selection, checkout, and receipt access.

The product editor now shows basic details, catalog details, SEO, and discounts on one page. Previous section URLs redirect to their section in the editor. Create a draft to get the product ID required for its variants, images, and discounts. Basic product edits and catalog edits use independent revisions, so saving one section leaves the other section’s unsaved changes in place.

The SEO form supports a separate H1, browser title, search/social title, meta description, search synonyms, publicly visible product tags, and the cover image title. Gallery images support alt and title independently. Each saved additional variant shows its available stock and links to the logged stock adjustment workflow.

Product videos use `POST /api/admin/products/:id/video` with a multipart `video` field and require `products:manage`. The current limit is an 8 MB MP4. `DELETE` removes the attached video. Published product videos support byte-range reads through `GET /api/store/products/:id/video`. The SEO and original product demonstration clip are applied once during preview seeding so future starts preserve staff edits.

The production preview upgraded its existing PostgreSQL database and loaded the product metadata and demonstration clip. Browser checks verified the consolidated form and legacy anchors on desktop and mobile, the draft-to-purchase workflow on desktop, and the published H1, browser title, searchable tag, and partial video response. Type checking, lint, and 420 Vitest tests passed.

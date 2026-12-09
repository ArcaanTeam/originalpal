# Storefront acceptance

The storefront is the first release gate. The design board numbers refer to the local UI/UX exports. A route smoke check loads the server response and checks the rendered page at 390 px and 1280 px for a visible heading, horizontal fit, and absence of staff authentication requests. Visual acceptance also requires comparing the rendered screen with its board and exercising its controls.

| Export                 | Coverage from the seeded route smoke check                                                                                                                                                                                                                                  | Acceptance evidence                                |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| 2 · Browse entry       | Home, categories, and deals at both widths. Playwright verifies the mobile menu, Escape and focus restoration, and that search text clears its icon. Shared navigation stays available from product to cart, and the mobile menu stays closed after Back                    | Home, Deals, and category directory recorded below |
| 3 · Discovery          | Category, search with and without results, and compare at both widths. Playwright verifies suggestions, result navigation, that mobile filtering and sorting preserve each other, and populated comparison with seeded specifications, keyboard scrolling, and item removal | Visual comparison recorded below                   |
| 4 · Product and review | Product details and the authenticated review form at both widths. Playwright verifies loaded gallery photos, RTL keyboard selection, and that the selected cable SKU and price carry into the cart. The seeded white headphone variant blocks adding to the cart            | Visual comparison recorded below                   |
| 5 · Purchase           | Playwright verifies guest purchase from an empty cart through the cancelled-payment screen, retry, demo payment, and receipt at both widths. The HTTP flow also covers signed-in purchase and confirmation replay                                                           | Visual comparison recorded below                   |
| 6 · Identity           | Browser checks issue and verify a preview OTP at 390 px and return the shopper to private order history. The phone correction and resend states run at both widths                                                                                                          | Sign-in and account comparison recorded below      |
| 7 · Account            | Seeded account screens at both widths. Browser checks cover profile and address changes, order and receipt access, returns, wishlist, wallet, reviews, and support                                                                                                          | Sign-in and account comparison recorded below      |
| 8 · Content            | Magazine, article, contact, FAQ, and seeded terms and privacy pages at both widths. Playwright submits the contact form and verifies that a seeded draft article stays private                                                                                              | Visual comparison recorded below                   |
| 9 · Errors             | Localized not-found and server-error screens with storefront recovery actions. Recommendations use existing seeded paid-order and catalog fixtures                                                                                                                          | Error board comparison recorded below              |

## Home and Deals boards

The seeded Home and Deals pages use a teal storefront header with search, account, and cart controls. Desktop has a separate navigation row. Mobile has an accessible menu, category shortcuts above the Home campaign, and fixed shortcuts with space reserved below the footer. The header's mobile search icon and input text occupy separate space. The footer links use the available v1 storefront and account routes. The four exported Home and Deals boards were compared against the preview at 390 px and 1280 px.

Home displays the active seeded campaigns with real product photos and manual carousel controls. Grouped categories precede the offers on desktop. Mobile shows the offers first, with horizontally scrollable product cards, then groups the categories and guest sign-in. The recommendation rail uses in-stock bestsellers, and the buying guides rail uses published magazine articles.

Deals uses the next expiration among matching active product discounts for its countdown. The Home offer rail uses the same calculation with available products. The timer disappears from filtered results without a timed offer, and reaching zero refreshes the current listing. The preview seeds a timed JBL discount alongside permanent, scheduled, and expired examples. Category shortcuts, search filters, and sorting carry through the Deals URL. Desktop keeps the sort and apply controls visible and collapses the unused advanced filters.

The final scoped Playwright run passed 20 checks with four viewport-specific skips. It verified keyboard order, campaign switching with Enter, the mobile menu and search spacing, the live countdown, category and sort persistence, and absence of page-level horizontal overflow. Reseeding preserved the timed offer's original expiration.

The exported category directory was compared at 390 px and desktop. The preview uses a desktop group index and mobile disclosures for the seeded catalog groups. Playwright verifies both paths to the seeded travel drinkware listing, including its flask product.

## Browse, product, checkout, and content boards

- **Discovery (12 boards).** The comparisons covered category listings, search results, mobile filter and sort sheets, suggestions, empty results, and populated comparison. Search shows the database result count, and clearing filters preserves the query and sort. Desktop results use a filter sidebar, while mobile retains its sheets. Compare keeps the specification label visible during horizontal scrolling. Shoppers add comparison items from the catalog.
- **Product and review (4 boards).** The seeded headphones display their gallery and available variants. Product links copy a shareable URL without the current query string. Section links jump to specifications, reviews, and questions. The signed-in review page uses the shared gallery cover and keeps its dedicated route.
- **Cart and checkout (12 boards).** The comparisons used empty and stocked carts, shipping quotes, a pending demo payment, cancellation, and a successful retry. The current stage is exposed to keyboard and assistive-technology users, and the success page and printable receipt show the applied payment reference, amount, and timestamp after order ownership is checked. The cart still quotes the final amount during shipping, and the v1 payment scope uses the configured online or demo gateway.
- **Content (10 boards).** The magazine displays a lead article, related published articles, and newsletter signup. The contact page offers order tracking and help links. FAQ search matches question and answer text, and published legal pages show their actual revision timestamp. The preview seeds a published FAQ for the seven-day return window. Footer and support links use the available v1 routes.

The scoped comparison captured all 38 exported states and their seeded counterparts at 390 px and 1280 px. Every live state fit its viewport. The scoped Playwright run passed 42 checks with two viewport-specific skips. Reseeding the isolated preview retained one published return-policy FAQ.

## No Results boards

The empty search screen provides spelling and query tips, a category directory link, an action to clear filters while keeping the search term, and a rail of in-stock bestsellers. The browser scenarios cover an unmatched term and a matching item excluded by a price filter at both widths.

## Review form boards

The write-a-review form exposes five native star choices with labels and visible keyboard focus. The signed-in browser flow checks that a keyboard-selected score reaches the review API and that the seeded duplicate review is rejected. Separate positive and negative notes are saved with the review, visible to its customer and to moderators, and shown publicly after approval. Seeded approved notes render on the product page and seeded pending notes remain private. Review author names are anonymous by default. Customers with a profile display name can opt in to show that name, and the server takes it from the authenticated account. The preview includes both named and anonymous reviews.

The review form accepts optional JPEG, PNG, WebP, and MP4 attachments. Submission accepts up to five files, with 5 MB per image, 50 MB per video, and a 70 MB combined limit. The seeded headphones review includes two photos and the preview customer has a pending charger photo. Product pages display approved attachments. The owner and staff with review moderation permissions can inspect attachments before publication.

Clean-migration PostgreSQL coverage checks concurrent submission, owner and staff access, approval, and product archival. Reseeding the running preview preserved all three attachment IDs and byte fingerprints. Browser checks covered published photo rendering and guest denial at 390 px and 1280 px. The signed-in flow opened the pending photo and verified that a duplicate multipart submission returns HTTP 409.

The existing `POST /api/store/reviews` JSON contract is unchanged. For media, send multipart form data with a JSON `review` field and repeated `media` files. The request creates a single pending review and its attachments together. Invalid files return `review_media_invalid` and duplicate reviews keep the existing conflict contract. `GET /api/store/reviews/media/{id}` serves approved media for published products, or returns private media to its owner or a moderator. Other callers receive HTTP 404. Video responses support a single byte range.

## Empty cart boards

The empty cart offers a direct path to browse products and gives guests a sign-in link that preserves the cart as the return destination. It shows a rail of in-stock bestsellers from seeded paid orders, labeled with how the products were selected. The populated cart still shows its line items and checkout summary.

## Changed quotes and payment recovery

Desktop and mobile browser checks change the seeded daypack quantity after a quote, confirm that submitting the old total returns HTTP 409, and calculate the new total. The demo payment check also simulates a single service outage, verifies that the retry message appears, and completes payment and opens the receipt on a second attempt. Live payment-provider verification is a production launch gate.

## Sign-in and account boards

The comparison covered 23 exported sign-in and account screens at 390 px and 1280 px. Every preview screen fit its viewport. Desktop account pages share a sidebar with the current section highlighted. Mobile uses the account overview as its navigation hub. The sign-in uses a single six-digit field with device autofill, and the wallet presents its available refund credit and transaction history. The preview retains the shared storefront chrome, a compact profile focused on the display name, and a separate support ticket list.

The mobile browser signed in against the seeded preview API using Persian digits and returned to order history. At both widths the browser checked correcting the phone number and resending after the cooldown. The resend test verifies that issuing a fresh challenge clears the stale code and restores focus. The desktop OTP image used a simulated challenge, and previous browser acceptance covered live desktop verification.

An authenticated shopper could update the profile, add and set a default address, and remove it. Deleting the default promotes a remaining address. A second fictional customer owns a seeded address and order so the browser can verify that the first shopper cannot remove that address or open that receipt. The account flow also checks the shipped order timeline, wallet refund, saved reviews, return request, support ticket persistence, and logout.

The browser verified individual wishlist removal and re-adding, then cleared the wishlist after explicit confirmation and reloaded the empty state. A repeat seed on the disposable preview preserved both the empty wishlist and the second customer’s private address and order. The scoped Playwright run passed 19 checks with one viewport-specific skip. The PostgreSQL address integration check passed after clean migrations.

## Seeded order and return checks

Guests who open the seeded customer's receipt see the storefront 404 and noindex at both widths. The signed-in browser opens a shipped order, sees its two fulfillment events and tracking code, and follows the link to its printable receipt. At 390 px the delivered order offers a one-unit return for the flask, and the already-refunded grinder is excluded. The return history shows the existing refund. The regular account check leaves the eligible line available to the reviewer. CI also exercises actual submission and evidence upload in its fresh preview. An isolated local run confirmed the pending status, downloadable attachment after reload, and removal of the requested line from the order’s return controls.

Shoppers can submit a request through seven days after the recorded delivery. The order page and API use the same cutoff. Older deliveries that predate the fulfillment history use their stored order update timestamp. The preview includes a recent delivery and an order delivered 15 days before seeding. An expired submission returns HTTP 409 with reason `return_window_closed`. The browser flow checked the hidden controls and API rejection for the expired order, then submitted a return with evidence for the recent delivery. Reseeding preserved the expired order’s owner and recorded delivery timestamp.

The return history offers an entry point for a new request. It lists only the shopper’s orders with remaining eligible items, and each link opens the return controls on that order. The preview’s recent delivery appears in the list and the expired delivery stays out.

## Wishlist boards

The seeded account starts with a Soundcore headset, Redmi earbuds, and a travel flask on its wishlist. The cards use product gallery covers when a direct image is unavailable. Active discounts show both prices. Wishlist fixtures are inserted once so that removing a seeded item persists through restarts and reseeding. The browser flow checked the seeded photo and previous price, removed the headset, and saved it again from its product page. A separate reseed after removing one fixture kept the other two and did not restore the removed item.

## Storefront error boards

The 404 screen follows the exported search illustration and prominent error number. It offers search, Home, Deals, and shortcuts to the actual catalog categories and magazine. The recommendation rail uses in-stock bestsellers from the same paid-order, product, inventory, and gallery fixtures used by the catalog. Recommendations load separately from the recovery controls, so the 404 can still help shoppers when the database is unavailable.

The server-error screen uses the exported warning illustration and places Retry ahead of Home. It also offers a direct support link and keeps internal error text private. Both screens use the shared storefront header and mobile shortcut bar. The desktop recovery footer links to live storefront routes and has no database dependency.

All four exported error boards were compared against the preview at 390 px and 1440 px. The eight scoped Playwright checks passed at 390 px and 1280 px, including real HTTP 404, noindex, four seeded recommendations, functional recovery search, and private order receipts. A separate disposable preview rendered the 404 without recommendations while PostgreSQL was stopped. The same outage triggered the server-error screen on search at both widths. Keyboard activation of Retry restored the seeded Soundcore results after PostgreSQL restarted. That search route streams its shell first, so the error boundary appeared on a response whose HTTP status was already 200.

## Preview environment

The one-command preview built successfully with the browser test packages in their own workspace, outside the Docker build context. PostgreSQL, the storefront, and the order-expiry worker reached healthy status. The complete Playwright suite on that stack passed 21 checks with three viewport-specific skips. After `pnpm live:stop` and `pnpm live`, the order ID count and fingerprint were identical.

CI now runs the same one-command startup, browser suite, and restart check on a clean runner.

## Reviewer checkout and footer controls

Checkout quantity buttons update the displayed count and subtotal immediately. The server still validates stock and returns the authoritative cart. The final payment action sits below order items and delivery details, and pending orders expose a prominent continue-payment button. Checkout holds inventory for the existing 15-minute payment window. The preview has no separate paid reservation or delayed-dispatch product.

Staff with content permission can open **Footer settings** to edit link groups, select a storefront destination, and enable or disable each social profile. A channel can use its preset icon or an uploaded logo. The seeded footer includes two visible placeholder channels and one disabled channel, and subsequent preview starts retain editor changes.

Ten browser checks passed on the rebuilt seeded preview across desktop and mobile. They covered automatic cart totals while the network response was paused, stale checkout quote handling, payment retry and receipts, searchable social-platform selection, and saving both visibility states for a footer channel.

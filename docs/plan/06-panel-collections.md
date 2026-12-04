# Panel collection contract

Collection requests accept `page` (one-based), `pageSize` (1–100, default 12), `q` (up to 200 characters), and `sort`. A leading minus sign requests descending order. Each endpoint allowlists sort fields and any exact filters it supports. For example, `GET /api/admin/products?page=2&pageSize=10&sort=-price_toman&status=Published` returns the second page of published products ordered by price.

Paged responses include `pagination` with `page`, `pageSize`, `total`, and `pageCount`. An empty result has page 1 and page count 0. A page beyond the result set resolves to the last available page. Invalid recognized parameters, repeated recognized parameters, unsupported sort fields and unsupported exact filter values return HTTP 400. Collection HTTP responses carry private, no-store cache headers. Endpoints that previously returned named arrays retain those keys and their existing unpaged response when called without collection parameters.

| Endpoint                     | Search                              | Exact filters                   | Sort fields                                                                   |
| ---------------------------- | ----------------------------------- | ------------------------------- | ----------------------------------------------------------------------------- |
| `/api/admin/products`        | Name, SKU, slug                     | `status`                        | `name`, `sku`, `slug`, `price_toman`, `status`, `created_at`                  |
| `/api/users`                 | Username                            | `role`                          | `username`, `role`, `created_at`                                              |
| `/api/files`                 | Filename, MIME type, uploader       | `mime_type`, authorized `scope` | `original_name`, `mime_type`, `size_bytes`, `created_at`, `uploader_username` |
| `/api/admin/categories`      | Name, slug                          | —                               | `name`, `slug`                                                                |
| `/api/admin/inventory`       | Product, SKU                        | —                               | `name`, `sku`, `onHand`, `reserved`, `lowThreshold`                           |
| `/api/admin/shipping`        | Method, label, province, city       | `active`                        | `method`, `label`, `province`, `city`, `priceToman`, `etaDays`, `active`      |
| `/api/admin/orders`          | Order number                        | `status`                        | `number`, `status`, `date`, `total`                                           |
| `/api/admin/returns`         | Product, order number, reason       | `status`                        | `productName`, `orderNumber`, `status`, `quantity`, `date`                    |
| `/api/admin/support/tickets` | Subject, customer, mobile, assignee | `status`, `priority`            | `subject`, `status`, `priority`, `customer`, `date`                           |
| `/api/admin/contact`         | Subject, sender, email, message     | —                               | `subject`, `name`, `date`                                                     |
| `/api/admin/reviews`         | Product, title, author, body        | —                               | `title`, `product`, `rating`, `author`, `createdAt`                           |

For a database-backed collection, define the query allowlist at the boundary, use `sqlCollectionClause` with trusted columns, and perform count and page reads in one read-only repeatable-read transaction. Use `pageSqlCollection` to normalize page bounds. Where a screen already needs its full collection for editing or assignment, `collectionPayload` applies the same contract to the loaded rows.

`CollectionTable` takes visible columns, raw sort and filter values, and optional rendered cells for localized values or actions. Use its remote control for JSON API data and `RoutedCollectionTable` for server-rendered collections with URL state. The same component supports loaded rows for editing and reference lists. Current catalog, inventory and history, order, return, shipping, support, content, user, and file collection screens use the shared table.

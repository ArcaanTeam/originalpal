# apps/admin — back office (Next.js 16)

- Same stack and rules as `apps/web`. Desktop-first with full mobile views (the design has both). Same `[device]` mechanism.
- Auth: admin session cookie; every page declares required permission (`requirePermission('catalog.product.write')`); nav items are filtered by permission.
- Forms: React Hook Form + Zod; unsaved-changes guard; sticky save bar on mobile; Jalali date inputs.
- Shared SEO block, rich text editor (TipTap), media picker and upload dropzone live in `src/shared/` and are reused by Product, Category, Post, Page and Banner forms. Do not re-implement them per page.

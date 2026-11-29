# apps/web — storefront (Next.js 16, App Router)

- pnpm; React 19; TypeScript strict; Tailwind v4; shadcn/ui on Base UI from `packages/ui`.
- Device split: `proxy.ts` classifies mobile/desktop and rewrites to `app/[device]/…`; direct access to `/mobile|/desktop` is 404. Pages are thin and call `resolveView(device, {mobile, desktop})`.
- Feature layout: `src/features/<feature>/{api,model,components/{shared,mobile,desktop},views}` + `index.ts`.
- Rendering defaults per page type: see `docs/04-frontend-architecture.md#rendering-matrix`.
- Tests: Vitest (units/components), Playwright (flows). Check design with `/design-check`.

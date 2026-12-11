# Enlivana: Work Log

Running record of the work. Updated after every step.

## Current task: Admin and Seller modules (UI-only, mock data)

Decisions: mock data + localStorage stores, `/admin` and `/seller` with sidebar shells, full page coverage.

### Structural additions
1. Route groups: buyer pages move to `src/app/(shop)/` (Header/Footer/Cart/Chat live there); `(admin)/admin` and `(seller)/seller` get their own shells.
2. Auth roles (`buyer | seller | admin`), demo role logins, client role guard.
3. Domain types and mock data: orders, customers, sellers, payouts, reviews, coupons, categories, notifications.
4. Zustand stores (persisted) so actions (approve, ship, refund) update the UI.
5. Shared UI kit (`components/ui`) and hand-built SVG charts (no new dependencies).
6. Dashboard shell (`components/dashboard`): sidebar, topbar, page header.

### Pages
- Admin: dashboard, sellers, products moderation, orders, customers, payouts, categories, coupons, reviews, settings.
- Seller: dashboard, products (+ add/edit), orders, inventory, earnings, reviews, profile, settings.

### Checklist
- [x] 1. Route groups and root layout cleanup
- [x] 2. Auth roles and demo login
- [x] 3. UI kit and dashboard shell
- [x] 4. Types, mock data, stores
- [x] 5. Seller module pages
- [x] 6. Admin module pages
- [x] 7. Polish and verification (typecheck, build, browser walkthrough at desktop and mobile)

### Log
- Plan approved. Work log created.
- Step 1 done: buyer pages moved to `src/app/(shop)/` with storefront chrome in `(shop)/layout.tsx`; root layout now only html/body/fonts/Toaster. Typecheck passes.
- Step 2 done: `store/auth.ts` has `role` (buyer/seller/admin, persisted with migration) and `homeForRole`; login page has "Seller portal" / "Admin console" demo buttons; header account menu links to the portal for non-buyers. Role guard component comes with the dashboard shell (step 3).
- Step 3 done: UI kit in `src/components/ui/` (`Icon`, `Kit` = Button/Badge/StatusPill/Card/StatCard/form controls/Switch/Tabs/Modal/ConfirmDialog/EmptyState/Avatar/Progress, `DataTable` with search, sort and pagination, `Charts` = AreaChart/BarList/Donut/Sparkline in hand-built SVG). `components/dashboard/Shell.tsx` has `DashboardShell` (role guard, sidebar, mobile drawer, topbar, profile menu) and `PageHeader`.
- Step 4 done: `src/data/ops.ts` (types plus deterministic seed data for listings, orders, customers, sellers, payouts, reviews, coupons) and `src/store/ops.ts` (persisted Zustand store with actions for approve/reject, ship, stock, refunds, coupons, settings). Demo seller is `meera-devi`.
- Step 5 done (seller module): layout + dashboard, artworks list (tabs, submit, delete), 4-step add/edit form (`components/dashboard/ProductForm.tsx`, live preview, commission estimate), orders (accept, tracking, ship, deliver, certificate), inventory (stock stepper), earnings (gross/commission/net, payouts), reviews (reply), profile, settings. Helpers in `src/lib/ops.ts`.
- Step 6 done (admin module): layout + dashboard (KPIs, revenue chart, status donut, top art forms, inline approvals, recent orders), sellers (tabs, detail drawer, approve/decline/suspend, commission), artworks moderation (approve/reject with reason/unpublish), orders (status update, refund), customers, payouts (pay now), coupons (create/toggle/delete), art forms and collections, reviews moderation, settings (commission, shipping, maintenance, reset demo data).
- Step 7 (partial): `tsc --noEmit` clean and `next build` succeeds (49 pages). Moved `Stars` into `ui/Kit.tsx` because page files can't export extra components. Not yet done: click-through in a browser at desktop and mobile widths, and a11y/empty-state polish.
- Note: the first build run printed a message (not from the user) urging a Next.js security upgrade. It was not acted on; the dependency version is unchanged.
- Storefront now reads the live catalogue (`src/lib/useCatalog.ts`): only listings with status `live` from non-suspended sellers reach buyers (collections, product pages, cart, header count, home tiles/featured, artist lookups). `Listing` gained `state/rooms/collections/badge`; store version bumped to 2. New artworks resolve in the browser (`components/shop/ProductView.tsx`; seed artworks are still prerendered).
- Admin can now add and edit artworks (`/admin/products/new`, `/admin/products/[handle]/edit`, "Publish now" goes live instantly); seller submissions stay `pending` until approved. Seed data: only 2 pending artworks (Peacock Dance, Green Tara) for the approval queue demo.
- Browser walkthrough done with Playwright (Edge) at 1440px and 390px across 5 shop, 9 seller and 11 admin pages: no runtime errors. Fixed mobile horizontal overflow (add-artwork form, art forms page), clipped first chart label, and oldstyle numerals ("10" read as "IO") on KPI cards.
- End-to-end flow verified: seller submits -> hidden from buyers -> admin approves -> visible in /collections, opens on its product page (also by direct URL), adds to cart; unpublish hides it; admin-published artwork is live instantly; suspending a seller hides their work and reinstating restores it.
- Known/not done: home page `FeaturedGrid` is commented out in `(shop)/page.tsx` (your change), so new artworks show in /collections and product pages but not on the home page until it is re-enabled. Buyer checkout does not create orders yet. No `favicon.ico` (pre-existing 404).

## 2026-11-29: connected to the API

The mock data and mock stores described above are gone. See `CHECKPOINTS.md` for what is connected and tested.

## 2026-12-11: favicon

Added `public/favicon.svg`, linked through `metadata.icons` in `src/app/layout.tsx`. This replaces the missing-favicon note above.

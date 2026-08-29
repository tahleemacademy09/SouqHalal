# SouqHalal

A multi-vendor halal marketplace for buyers, sellers, and admins — built with React, TypeScript, Vite, Tailwind, and Supabase, targeting the Nigerian / West African market (Paystack payments, WhatsApp-negotiated orders, Hausa/Yoruba/Arabic name fields).

> ⚠️ **Maintenance rule for this file — read before you touch anything else:**
> **Every time a page, feature, or backend piece is added, changed, or finished, update the status table below in the same commit/session.** This README is the single source of truth for "what's done, what's left, what's next." Do not let it go stale — a contributor (human or AI) opening this repo should be able to read this file alone and know exactly where the project stands and what to build next, without digging through every file first.
>
> When updating:
> - Move a page from **Not started / Stub** → **In progress** → **Done** as work happens.
> - Add a one-line note if something is done but *not* production-ready (e.g. "works, but no error states yet").
> - Update "Next up" at the bottom whenever priorities shift.
> - If you add a new page/table/feature that isn't in this list yet, add a row for it — don't leave it untracked.

---

## Stack

- **Frontend:** React 18 + TypeScript + Vite, React Router, TanStack Query, Zustand, React Hook Form + Zod, Tailwind CSS
- **Backend:** Supabase (Postgres, Auth, Realtime) — see [`src/types/database.ts`](./src/types/database.ts) for the full schema as TypeScript types
- **File storage:** Cloudflare R2 (product images, halal certificates, seller logos/banners) — *not yet wired up*
- **Payments:** Paystack + WhatsApp-negotiated orders (per `PaymentMethod` type)

---

## Project status

**Overall: early skeleton.** Auth, cart, layouts, and the landing page are real and working. Almost every other page is a placeholder stub ("This page is being built"). The Supabase database schema exists only as TypeScript types — it has not yet been created as actual SQL/tables in a live Supabase project.

### Core infrastructure

| Piece | Status | Notes |
|---|---|---|
| Supabase client setup | Done | `src/lib/supabase.ts` |
| Supabase SQL schema (tables, RLS) | **Not started** | Only TS types exist in `src/types/database.ts`; no `.sql` migration files in repo yet |
| Cloudflare R2 image storage | **Not started** | Planned to hold product images / certs, keep Postgres light |
| Auth context (login/session state) | Done | `src/context/AuthContext.tsx` |
| Cart context | Done | `src/context/CartContext.tsx` |
| Route guards (buyer/seller/admin) | Done | `src/App.tsx` |
| Layouts (public/buyer/seller/admin) | Done | `src/components/layout/` |

### Public pages

| Page | Status | Notes |
|---|---|---|
| Landing page | Done | `src/pages/LandingPage.tsx` |
| Browse page | Stub | `src/pages/BrowsePage.tsx` |
| Category page | Stub | `src/pages/CategoryPage.tsx` |
| Product page | Stub | `src/pages/ProductPage.tsx` |
| Store (seller storefront) page | Stub | `src/pages/StorePage.tsx` |

### Auth pages

| Page | Status | Notes |
|---|---|---|
| Login | Done | `src/pages/auth/LoginPage.tsx` |
| Signup | Done | `src/pages/auth/SignupPage.tsx` |
| Forgot password | Stub | `src/pages/auth/ForgotPassword.tsx` |
| Reset password | Stub | `src/pages/auth/ResetPassword.tsx` |

### Buyer pages

| Page | Status | Notes |
|---|---|---|
| Dashboard | Stub | `src/pages/buyer/BuyerDashboard.tsx` |
| Orders | Stub | `src/pages/buyer/BuyerOrders.tsx` |
| Order detail | Stub | `src/pages/buyer/BuyerOrderDetail.tsx` |
| Wishlist | Stub | `src/pages/buyer/BuyerWishlist.tsx` |
| Messages | Stub | `src/pages/buyer/BuyerMessages.tsx` |
| Settings | Stub | `src/pages/buyer/BuyerSettings.tsx` |
| Cart page | Stub | `src/pages/buyer/CartPage.tsx` |
| Checkout page | Stub | `src/pages/buyer/CheckoutPage.tsx` |

### Seller pages

| Page | Status | Notes |
|---|---|---|
| Dashboard | Stub | `src/pages/seller/SellerDashboard.tsx` |
| Products list | Stub | `src/pages/seller/SellerProducts.tsx` |
| New product | Stub | `src/pages/seller/SellerProductNew.tsx` |
| Edit product | Stub | `src/pages/seller/SellerProductEdit.tsx` |
| Orders | Stub | `src/pages/seller/SellerOrders.tsx` |
| Analytics | Stub | `src/pages/seller/SellerAnalytics.tsx` |
| Messages | Stub | `src/pages/seller/SellerMessages.tsx` |
| Reviews | Stub | `src/pages/seller/SellerReviews.tsx` |
| Settings | Stub | `src/pages/seller/SellerSettings.tsx` |
| Billing / subscription | Stub | `src/pages/seller/SellerBilling.tsx` |
| Verification | Stub | `src/pages/seller/SellerVerification.tsx` |
| Onboarding flow | Stub | `src/pages/seller/SellerOnboarding.tsx` |

### Admin pages

| Page | Status | Notes |
|---|---|---|
| Dashboard | Stub | `src/pages/admin/AdminDashboard.tsx` |
| Sellers | Stub | `src/pages/admin/AdminSellers.tsx` |
| Products | Stub | `src/pages/admin/AdminProducts.tsx` |
| Orders | Stub | `src/pages/admin/AdminOrders.tsx` |
| Reports | Stub | `src/pages/admin/AdminReports.tsx` |
| Verification queue | Stub | `src/pages/admin/AdminVerification.tsx` |
| Campaigns | Stub | `src/pages/admin/AdminCampaigns.tsx` |
| Settings | Stub | `src/pages/admin/AdminSettings.tsx` |

---

## Next up

1. Write the Supabase SQL schema + RLS policies matching `src/types/database.ts`.
2. Wire up Cloudflare R2 for image uploads (product photos, halal certs, seller branding).
3. Build out Browse / Category / Product / Store pages against real data.
4. Build seller product management (new/edit/list) so sellers can actually list items.
5. Build checkout + order flow (Paystack + WhatsApp-negotiated path).

*(Update this list as priorities shift — don't leave it pointing at finished work.)*

---

## Getting started

```bash
npm install
npm run dev
```

Requires a `.env` file with:
```
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

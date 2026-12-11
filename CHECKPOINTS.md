# Frontend ↔ API connection checkpoints

A box is ticked only when it has been run and passed.
Last proof (2026-11-29): 29/29 browser checks against the real API on a temporary MySQL,
`npm run build` clean, API tests 36/36.

## How to run

1. API: in `enlivana-api`, `npm run dev` (port 4000).
2. UI: in `enlivana-ui`, `npm run dev`, then open `http://localhost:3000` (not `127.0.0.1`; the API only allows `localhost:3000`).
3. A different API address goes in `.env.local` (see `.env.example`).

First time: create the admin account (`enlivana-api/CHECKPOINTS.md`), sign in, add an art form,
add an artwork, upload a photo, publish.

## 0. Safety
- [x] UI source copied to `../_backup/ui-before-api/` before any change

## 1. Foundation
- [x] API client (token, refresh, errors, image addresses)
- [x] Money handled in paise everywhere

## 2. Accounts
- [x] Register, sign in, stay signed in after reload, sign out
- [x] Forgot / reset (link taken from the API log) / change password
- [x] Profile and addresses
- [x] Blocked customer cannot sign in; buyer cannot open the admin console
- [ ] Reset email really delivered (needs an email provider)

## 3. Catalogue
- [x] Home art forms, collections (filters, sort), artwork page, wishlist
- [ ] Page buttons with more than one page of artworks (built, not run)

## 4. Cart and orders
- [x] Cart add / change quantity / gift wrap, kept after reload
- [x] Checkout creates an order and reserves stock; My orders; cancel returns stock
- [ ] Real Razorpay test payment (needs test keys in the API `.env`)

## 5. Admin
- [x] Art forms (create), artworks (create, edit, photo upload, publish)
- [x] Orders to shipped and delivered, block customer, audit log, dashboard
- [ ] Edit an art form, hide an artwork, unblock a customer, refund (built, not run)

## 6. Dummy data removed
- [x] Mock data files and mock stores deleted
- [x] Screens without an API show "Coming soon"

## 7. Final proof
- [x] Type check and production build pass
- [x] Browser walkthrough; no sideways scrolling at phone width

## 8. Your own check, on your database
- [ ] Admin account created
- [ ] First real art form and artwork added and visible in the shop
- [ ] One order placed as a buyer

## Waiting for a backend

| Screen | Phase |
|---|---|
| Coupons, reviews, settings, collections and room filters, server wishlist | 2 |
| Seller portal, sellers, payouts, artist names on artworks | 3 |

The wishlist is still saved in the browser only.

## 9. Users page (admin adds sellers)
- [x] Type check passes
- [ ] Browser check: add a seller, edit, block, sign in as the seller (built, not run)

## 10. Open home page, guest cart, admin login
- [x] Visitors see the home page and fill a cart; registration is asked for at checkout
- [x] The guest cart moves into the account on register or sign in
- [x] `/admin/login`; admin pages now live in `app/(admin)/admin/(console)/`
- [x] Type check, production build and browser walkthrough pass (21 checks, throwaway database)

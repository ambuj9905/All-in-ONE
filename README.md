# ALL IN ONE — Wholesale E‑Commerce

**Live site:** <https://all-in-one-wholesale-3d1635.freebuff.site> · **Admin:** <https://all-in-one-wholesale-3d1635.freebuff.site/admin/login> (`allinonewholesale20@gmail.com`, change the password after first sign-in).

The live site runs on Cloudflare (Sites) with D1 for the database and R2 for uploaded images. The guide below is for running the same code on your own computer or a VPS. On the live site, email/Razorpay keys go in Sites → Secrets, not `.env.local`.

A complete wholesale store built with **Next.js 16 (App Router)**, **React 19**, **TypeScript** and **SQLite** (Node's built-in `node:sqlite`). It includes a responsive storefront, secure customer accounts, a working cart and checkout with Razorpay online payments, and a full admin dashboard.

## Run in VS Code (Windows / macOS / Linux)

1. Install **Node.js 24 LTS** from <https://nodejs.org/>. The project needs Node **22.13 or newer** because it uses Node's built-in SQLite module. Node 24 is recommended.
2. Extract the ZIP and open the `all-in-one-wholesale` folder in VS Code (**File → Open Folder**).
3. Open a new terminal in VS Code (**Terminal → New Terminal**) and run:

```bash
npm install
npm run seed        # creates data/store.db and fills the catalogue (also happens automatically on first run)
npm run dev         # http://localhost:3000
```

4. Open <http://localhost:3000> in your browser. Press `Ctrl + C` in the terminal to stop the site.

On Windows PowerShell, the same commands work. If you use `npm start` (production mode) on plain `http://localhost` and login does not stick, run:

```powershell
$env:COOKIE_SECURE="false"; npm start
```

A short Hinglish guide is also included as `START-HERE.txt`.

For a production build (optional; `npm run dev` is enough for local use):

```bash
npm run build
npm start
```

> Login cookies are `Secure` in production builds. When testing `npm start` over plain `http://localhost`, start it with `COOKIE_SECURE=false npm start`. On a real HTTPS domain, leave it unset.

### Admin account

The database seed creates one admin account and no demo customer.

| Role | Email | Password |
| --- | --- | --- |
| Admin | `ADMIN_EMAIL` from `.env.local`, else `allinonewholesale20@gmail.com` | `ADMIN_PASSWORD` from `.env.local`; if empty, `npm run seed` prints a random password once |

Admin login: **/admin/login** (link also in the top bar under “Admin”).

Change the admin password from **My Account → Login & Security** after first sign-in.

### Backup

Run `npm run backup` to save a copy of the database and uploaded images in `backups/` (last 14 days kept). On a live server, schedule it daily with cron — see `SETUP-GUIDE.md`.

## Online payments (Razorpay)

Checkout has a **Pay online — UPI, Card, Net Banking** option powered by Razorpay. It is enabled only when Razorpay keys are set in `.env.local`; without keys the option is shown disabled so customers can still use the offline methods.

1. Create a Razorpay account at <https://razorpay.com> and complete business KYC.
2. In the Razorpay Dashboard open **Account & Settings → Websites & API keys** and generate **Test** keys.
3. Create `.env.local` in the project folder (copy `.env.example`) and add:

```bash
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxx
RAZORPAY_WEBHOOK_SECRET=pick-a-long-random-string
```

4. In the Razorpay Dashboard open **Account & Settings → Webhooks**, add the URL `https://your-domain.com/api/payments/razorpay/webhook`, select the events `payment.captured`, `payment.failed` and `order.paid`, and enter the same webhook secret. Webhooks need a public HTTPS domain; localhost works for the normal payment flow without the webhook.
5. Keep **auto-capture** ON in the Razorpay payment settings. If a payment comes back as authorised instead of captured, the website asks Razorpay to capture it automatically.
6. Restart the site, test with Razorpay test UPI/cards, then replace the Test keys with **Live** keys after KYC.

How it works: checkout saves the order as pending, opens Razorpay Checkout, and the server verifies the Razorpay signature and amount before marking the order **Paid**. The webhook is a backup confirmation. If a customer closes the Razorpay window without paying, the order stays pending and a **Pay now** button on the confirmation page lets them finish the payment. Admin → Orders shows the payment status and Razorpay payment ID. Card and UPI details are entered on Razorpay and are not stored on this website.

## What is included

**Catalogue data**
- **767 products across 39 categories**, taken from the supplied wholesale catalogue PDF: product names, wholesale prices, price ranges (where the catalogue has two variant prices), MOQ in pieces and product photos.
- 764 product photos are cropped from the catalogue PDF. The 3 items whose photo cells were blank (two smart watches and one mini fan) use AI-generated product photos.
- Only catalogue products are included. The older bags, apparel, footwear and accessories range has been removed. Branding on the site remains **ALL IN ONE**.
- Seven clothing-like catalogue items were removed on request: CAP, E-GLOVES, SPA GEL SOCKS, KNEE SOCKS, CLOTH PUSHUP BRA, BALL RAIN COAT and RAIN COAT. The old raincoat category is now **Pouch / Shoe Cover** and lists rain cards, phone pouches and shoe covers only.

**Storefront**
- Homepage: hero carousel, feature strip, full 39-category grid, New Arrivals, Our Story, How We Work, featured products, CTA banner, newsletter and footer.
- Catalogue with category sidebar (40 entries, scrollable), search, category and sort filters, 36 products per page with pagination, empty states and SEO metadata.
- Product pages with product photo, catalogue price (or price range), MOQ, quantity stepper that moves in MOQ steps, Add to Cart, Enquire Now, wishlist, specifications and related products.
- New Arrivals (products marked NEW in the catalogue), About Us, Contact Us, How to Order, Shipping Policy, Return & Refund Policy, Terms & Conditions, Privacy Policy.
- Wishlist and cart saved on the device (localStorage), checkout with server-side price calculation and order confirmation page.
- Online payment at checkout via Razorpay (UPI, cards, net banking) with server-side signature verification, webhook backup and a Pay now option for unpaid online orders. Offline methods (bank transfer, UPI, cash on delivery, approved credit terms) remain available.
- Floating WhatsApp button, scripted live-chat widget with an enquiry form, contact form, product enquiry popup and newsletter form.
- Responsive layouts for desktop, tablet and mobile, sticky header, scroll reveals, toasts and reduced-motion support.

**Accounts**
- Sign up and sign in with email **or** mobile number; bcrypt password hashing; HTTP-only session cookies stored as SHA-256 hashes.
- Google sign-in (OAuth 2.0) via `/api/auth/google`.
- Forgot password / reset password with one-time, 60-minute tokens.
- Account area: overview, full order history for signed-in customers, profile editing, password change, sign out.

**Admin dashboard** (`/admin`)
- Protected by a server-side admin role check on every page and API route.
- Dashboard with revenue, pending orders, enquiries, product counts and recent activity.
- Products: add, edit, delete, stock status, badges, New/Featured flags, price, optional max price for variant ranges, MOQ and multi-image upload (JPG/PNG/WEBP/GIF/AVIF, max 5 MB) or image URL.
- Categories: add, edit, delete (blocked while products use the category), cover image and sort order.
- Orders: search, filter, view items and customer details, update status, add courier + tracking number (auto-marks shipped and emails the customer), open/print the GST invoice, message on WhatsApp, delete.
- Enquiries: search, filter by status/type, update status, reply by email, delete.
- Homepage banners: add, edit, delete, reorder, activate/hide with image upload.
- Users: search, filter, change role (customer/admin), delete, with guards against self-demotion and self-deletion.

## Environment variables

Copy `.env.example` to `.env.local` and fill only what you need.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public site URL, used for canonical links, sitemap and OAuth redirect. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Enable “Continue with Google”. Authorised redirect URI: `{SITE_URL}/api/auth/google/callback`. Without these, the button explains that Google sign-in is not configured. |
| `RESEND_API_KEY`, `EMAIL_FROM` | Send emails through Resend: order confirmation to the customer, new-order alert to the admin, shipping/tracking email, and password-reset links. Without the key, orders still work but no emails go out. |
| `ADMIN_EMAIL` | Where new-order alert emails are sent. Comma-separate for more than one address. Defaults to the business email in `src/lib/settings.ts`. |
| `GSTIN` | Your 15-character GSTIN, printed on the customer GST invoice. |
| `GST_RATE` | GST rate included in catalogue prices (default `18`). |
| `GST_HSN` | HSN code printed on invoice rows. Confirm the correct code with your accountant. |
| `DEMO_RESET_LINKS=true` | Show the reset link on screen instead of emailing it (for demos). On `localhost` this is automatic. Leave unset on a real public site. |
| `COOKIE_SECURE=false` | Only for local HTTP testing of a production build. |
| `DATABASE_PATH` | Override the SQLite file path (default `./data/store.db`). |

## Uploads

Product, category and banner images uploaded from the admin panel are stored in `public/uploads/` (git-ignored) and served by `/api/uploads/[filename]`, so new files work immediately without restarting the server. For multi-instance or serverless hosting, replace this folder with object storage (for example S3 or Cloudinary) by changing `/api/admin/upload`.

## Project structure

```
src/
  app/
    (site)/            Storefront pages (home, catalogue, product, cart, checkout, auth, account, policies)
    admin/             Admin login and dashboard pages
    api/               Auth, orders, enquiries, uploads and admin CRUD route handlers
    globals.css        Storefront design system
    admin.css          Admin dashboard styles
    sitemap.ts, robots.ts, icon.svg
  components/          Shared UI (Header, Footer, ProductCard, HeroCarousel, ChatWidget, admin managers…)
  lib/                 Database, schema, seed data, queries, auth helpers, settings
scripts/seed.ts        Database seeding script
data/store.db          SQLite database (created on first run; git-ignored)
public/images/catalogue/  Product photos for all 767 catalogue items (used for cards, categories and banners)
public/images/site/    Warehouse photo used in the homepage story section
src/lib/seed-data.ts   Full catalogue seed: 39 categories, 767 products, 3 banners
```

## Email notifications, GST invoice and courier tracking

**Emails (Resend)**
- Customer order confirmation: order number, items, totals, delivery address, payment status, invoice link. Sent when an offline order is placed, or right after a Razorpay payment succeeds.
- Admin new-order alert: sent to `ADMIN_EMAIL` (or the business email) for every new order, with items, customer contact, payment status and admin/invoice links.
- Shipping email: when you save a courier + tracking number in the admin order card, the customer gets the tracking number and tracking link.
- Each email is sent once per order (tracked on the order row), so Razorpay verify + webhook cannot send duplicates.
- Set up: create a free Resend account, verify your domain (or use `onboarding@resend.dev` for testing, which only sends to your own Resend email), then put `RESEND_API_KEY`, `EMAIL_FROM` and `ADMIN_EMAIL` in `.env.local` and restart.

**GST invoice**
- Every order has a printable tax invoice at `/invoice/<order-number>` (link on the order confirmation page, My Account, admin orders and emails). The page has a Print / Save as PDF button.
- Catalogue prices include GST. The invoice back-calculates taxable value and GST per line, then splits it into CGST + SGST for Bihar deliveries and IGST for other states, with amount in words.
- Invoice number format: `AIO/INV/2026-27/000012` (based on the order id and financial year).
- Add `GSTIN` in `.env.local` before giving invoices to customers; until then the invoice prints “Not added”. Set `GST_RATE` (default 18%) and `GST_HSN` to match your products. The tax rate used for an order is saved on the order at the time it is placed.

**Courier tracking**
- Admin → Orders: each order card has a Courier tracking form (courier, AWB/tracking number, optional tracking link). The link is auto-built for Delhivery, Shiprocket, Blue Dart and DTDC; other couriers fall back to a web search link, or paste the exact courier link.
- Saving a tracking number marks the order as shipped (unless delivered/cancelled) and emails the customer. Updating the tracking number later sends the email again.
- Customers see tracking details on the order confirmation page, in My Account → Orders and in the shipping email. A public `/track-order` page lets a customer open an order by order number.

## Checks run

- `npx tsc --noEmit` — passes.
- `npm run build` — passes.
- Catalogue import checked: 39 categories, 767 products, every product has a valid local photo, no category is empty, and all prices and MOQs are greater than zero.
- API flows tested: customer login, order placement with a price-range product (server-side totals and order confirmation page), admin login, admin product create with a price range and delete.
- Browser flows checked: homepage (39 category cards, 3 hero slides, no overflow, no broken images), catalogue (36 cards per page, 40 sidebar category entries, pagination), product pages (single price, price range, AI photo), new arrivals (12 items), admin dashboard, admin products list (767 rows), product edit form and categories list (39 rows).

## Notes

- Product photos come from the supplied catalogue PDF (3 blank photo cells were filled with AI-generated images). Replace any file in `public/images/catalogue/` with a better photo whenever you have one.
- Catalogue prices are indicative, as stated in the catalogue. The product page, cart and order use the lower/first catalogue price; for the 7 products with a variant price range, the team confirms the exact variant price before billing.
- Clothing-like catalogue items (cap, socks, e-gloves, raincoats and innerwear) have been removed from the website. The website now has 767 products in 39 categories. Cleaning gloves and a woolen door mat are still included because they are household products, not clothing.
- The address in `src/lib/settings.ts` is now the Sasaram address (Mico, Near Rohit Hotel & Satyam Palace, Mehta Colony, Sasaram, Bihar). The PIN code, phone, WhatsApp number, email IDs, business hours and social links are still placeholders — send the real details to update them in the same file.
- Online payments use Razorpay and stay disabled until `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET` are added. Offline methods (bank transfer, UPI, cash on delivery or approved credit terms) still work. No card or UPI details are collected or stored on this website.

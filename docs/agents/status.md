# Status log (newest first)

## 2026-12-04 — Claude (review of brief 006)
- Live at 375×812 on `ee859fc`: the list panel opens below the site header, "הרשימה" and the `×` "סגירת הרשימה" are fully visible, Escape closes it. One piece reads "הרשימה, יצירה אחת". Brief 006 closed.
- No open briefs. Left for the user, outside the code: Railway Hobby before about Dec 20, MySQL backups, remove a public MySQL TCP proxy if there is one, upload the `oryosef.dev` landing page.

## 2026-12-04 — Cursor (brief 006)
- The list panel starts below the site header (78px, 68px under 768px), so "הרשימה" and the close button are not covered on a phone. The header list button stays clickable.
- One piece is "הרשימה, יצירה אחת" and "Your list, 1 piece". Zero and more than one stay as written in the brief.
- `npm run lint --prefix client`: 0 errors, the same 2 hook warnings. `npm run build --prefix client` passed.

## 2026-12-04 — Claude (review of brief 005, opened brief 006)
- Read `1ab59aa`: the stray `}` is gone, list wording replaces cart, add buttons are named per piece, the list button has the count and `aria-expanded`, the close button and the WhatsApp link have names, the toast is a `role="status"` that stays in the page, Escape closes the list and returns focus. Checkout and thank-you are removed; admin orders untouched. Brief 005 closed.
- Live at 375×812: "נוסף לרשימה" shows after adding a piece; the list opens and Escape closes it. Found: the panel's heading and `×` are hidden under the site header on a phone. The list button reads "הרשימה, 1 יצירות" for one piece.
- Opened brief 006 for Cursor (panel under the header on a phone, singular count).
- Berta, not this repo: berta.oryosef.dev shows Partial highlights at $100 on a fresh load.

## 2026-12-04 — Cursor (brief 005)
- Removed the extra `}` in `App.css`, so "נוסף לרשימה" is visible. The status line stays in the page and only shows while the note is up.
- Clear button and its confirm window now say list, not cart. The count reads "יצירה אחת" / "N יצירות" and "1 piece" / "N pieces".
- The header button names the count and whether the list is open. Each add button names its piece. The close button and the WhatsApp link say what they do. Opening the list focuses its heading. Escape closes it and returns focus to the header button. Plus, minus, and remove are at least 44px.
- The header icon is a list, not a cart. Checkout and the thank-you page are gone from the storefront. Admin orders were not touched.
- Out of stock no longer blocks the list. Answered in the brief: a customer can ask about a piece even when none are in stock.
- `npm run lint --prefix client`: 0 errors, the same 2 hook warnings. `npm run build --prefix client` passed. Did not click through 375px in a browser.

## 2026-12-04 — Claude (review of a83c26d and 5aa2566, opened brief 005)
- Live check on raziel.oryosef.dev: no prices on the storefront; 14 "הוספה לרשימה" buttons; the header list button opens the list; "שליחת הרשימה לוואטסאפ" builds `שלום רזיאל, אשמח לשמוע על:` with one `- name × qty` line per piece (tested with two mezuzahs, not sent). `/health` ok.
- Found: a stray `}` in `client/src/App.css` (line 840) drops the `.cart-notification` rule, so the "נוסף לרשימה" toast is in the DOM but not visible. Clear button and its modal still say "סל" / "cart". List button, add buttons, send link, and close button need accessible names.
- Opened brief 005 for Cursor (fix the CSS, the list copy, and accessibility; optional: list icon and removing the unreachable checkout). Legal texts already match a US business after 5aa2566 (no Israel, no 5568).
- Open question for the user in brief 005: may out-of-stock pieces go on the list?

## 2026-11-24 — Claude (review of brief 004, security pass)
- Brief 004 reviewed: lint 0 errors (3 old warnings), build passes, no cyan left in `client/src`, admin screen uses `/api/admin/products`, PUT/POST, hide/show; English names from `title_en`. Cursor's test product "מוצר בדיקה" stays hidden in the local DB (not in the Railway seed).
- Server security:
  - `helmet` with a CSP (own scripts only, Google Fonts, own images), `frame-ancestors 'none'`, HSTS, nosniff, no `X-Powered-By`; `upgrade-insecure-requests` only when `NODE_ENV=production`. CORP `same-site` so dev (5173 → 5000 photos) still works.
  - `npm audit fix` + `nodemailer` 10: `npm audit --omit=dev` reports 0 vulnerabilities (was 11, one critical).
  - Login/register accept only string email/password (an object could reach a SQL placeholder). New customer passwords need 8+ characters.
  - `verifyAdmin` checks the admin still exists and is active on every request; admin tokens last 1 day (customers 7); JWTs pinned to HS256. In production the server refuses to start with a `JWT_SECRET` under 32 characters.
  - Contact form validated (name, email, date not in the past, HH:MM, meeting type, channel, lengths) and escaped in the admin email; Google Sheets cells starting with = + - @ are prefixed so they stay text. `escapeHtml` moved to `server/utils/escapeHtml.js`.
- Tested on a scratch DB with the production build (dropped after): 25 checks pass (headers, object logins 400, forged `alg=none` 401, customer token on admin 403, deactivated admin 401 at once, contact validation, photo upload). The built site under the CSP: 14 cards, all three fonts load, no console errors.
- Small client exception (Cursor was idle): `AuthModal.jsx` sign-up password `minLength` 8 with a hint; login unchanged.
- `docs/DEPLOY-RAILWAY.md`: add `NODE_ENV=production`, `JWT_SECRET` 32+ characters.

## 2026-11-23 — Cursor (brief 004)
- The admin products screen loads `GET /api/admin/products`, including hidden products. Add calls `POST /api/products`. Edit calls `PUT` with only the changed fields. The trash button is now hide/show (`is_active`); hiding asks first. Hidden rows are dimmed and marked "מוסתר" / "Hidden". Photos, stock, and saves refresh the table and the storefront. The trending badge and the modal's status and image fields are gone. The price column shows USD and the shekel site price.
- English catalog names and descriptions prefer `title_en` / `description_en`, then the mock text, then Hebrew. Shared in `client/src/utils/catalogProduct.js`.
- Contact modal, admin dashboard, orders, order details, contact requests, and products management no longer use the cyan glows. Tables stay inside their own box at 375px.
- Checked locally: added "מוצר בדיקה" / "Test product", changed its price to $12 and saw $12 / 44 ₪ on the site, hid it, showed it, and hid it again. It is left hidden. Real catalog prices were not edited (large mezuzah still $250). English catalog and cart show "Test product" and the seeded English names. At 375px the page does not scroll sideways.
- `npm run lint --prefix client` passed (3 existing react-hooks warnings, 0 errors). `npm run build --prefix client` passed.

## 2026-11-23 — Claude (admin products API, English names)
- `POST /api/products` (create), validated `PUT /api/products/:id` (any subset; `{ is_active: false }` hides), `GET /api/admin/products` (hidden included). Validation in `server/utils/productFields.js`; `Product.update` no longer takes raw body keys. No delete: orders reference products.
- `dbOptions.decimalNumbers`: prices and totals come back as numbers. On a fresh schema they were `"250.00"` strings, which would have broken client math on Railway.
- `seed-products.json` now has `title_en` / `description_en` for all 14. `initDb` adds missing `title_en` / `description_en` columns on older DBs and fills empty English text by Hebrew title (never overwrites). Applied to the local DB.
- Tested on a scratch DB (dropped after): 14/14 English filled, create 201 / invalid 400 with field list / no token 401, update 200 / bad stock 400 / unknown fields 400 / missing 404, hide removes from the public catalog and stays in the admin list, a test order totals 1100 as a number.
- Opened brief 004 for Cursor: wire add/edit/hide in the admin products screen, English names from the DB, restyle `ContactModal` and the admin CSS.

## 2026-11-23 — Claude (review of brief 003)
- Read the diff (`productVisuals`, `mediaUrl`, `utils/productPhoto.js`, `ProductPhotoCell`). Lint 0 errors (3 old hook warnings), build passes.
- Storefront on the local API: 14 cards, 11 amulets show the illustration with the "תמונה להמחשה" label and an alt that says so, 0 broken images, no horizontal scroll. The local DB has no leftover test photos.
- Admin upload in the UI not repeated by Claude (needs the real admin password); the server side was tested separately.

## 2026-11-23 — Cursor (brief 003)
- Product photos use `mediaUrl` in `client/src/utils/api.js`, so a relative `/api/products/:id/image?v=` address goes through the API base in dev. Catalog, cart, and the admin table all read that URL from `normalizeProductFromDB`.
- Image order: uploaded photo, then the local large mezuzah, medium mezuzah, and Seal of Solomon, then `client/src/assets/amulet-illustration.jpg` for an amulet with no photo (label "תמונה להמחשה" / "Illustration only", `imageIsIllustration`), then the emblem placeholder. The label is not shown on cart thumbnails.
- Admin product rows upload, replace, and remove a photo. The file is shrunk in the browser (longer side at most 1600px, JPEG 0.85, EXIF rotation where the browser supports it) and sent as the raw body of `PUT /api/products/:id/image`. Remove confirms, then `DELETE`. Success refreshes the product list without a page reload. Errors use the brief's Hebrew and English copy. On a phone the row stacks and the buttons are 44px tall.
- Checked on the local API: signed in as admin, uploaded a photo to one amulet, saw it in the catalog without reloading, replaced it, removed it, and the illustration came back. At 375px the catalog and the products table do not scroll sideways.
- `npm run lint --prefix client` passed (3 existing react-hooks warnings, 0 errors). `npm run build --prefix client` passed.

## 2026-11-23 — Claude (product photos, server)
- New `product_images` table in `schema.sql` (one photo per product, stored in MySQL so it survives Railway redeploys and is in the backups). `initDb` creates it; already applied to the local DB.
- `server/controllers/productImageController.js` + routes in `productRoutes.js`: `PUT /api/products/:id/image` (admin, raw JPEG/PNG/WebP body, max 4 MB, checks the file signature), `DELETE` (admin), `GET` (public, cached a year, `?v=` changes per upload). Upload sets `products.image_url` to `/api/products/:id/image?v=…`.
- Tested on a scratch DB (dropped after): no token 401, fake PNG 415, text 415, 5 MB 413, missing product 404, upload 200 and bytes identical on GET, re-upload changes the URL, delete clears `image_url` and GET returns 404.
- Opened brief 003 for Cursor: `mediaUrl` helper, illustrative amulet photo with a "תמונה להמחשה" label, upload/replace/remove in the admin products table with in-browser resize. The illustration file goes in `docs/agents/assets/amulet-illustration.jpg` (the user is saving it there).

## 2026-11-23 — Claude (review of brief 002)
- Reviewed the redesign: lint 0 errors, build passes. Desktop at 1280 matches the approved mockup (header, hero, trust strip, catalog grid with chips, about, meeting band, footer). At 375px `scrollWidth` equals the viewport: no horizontal overflow.
- Admin tables (`OrdersTable.css`, `OrderDetailsModal.css`) still use the old cyan. That was out of scope; fold it into the next client brief.

## 2026-11-23 — Cursor (brief 002)
- Storefront restyled around one symbol: `docs/agents/assets/emblem.svg` copied to `client/src/assets/emblem.svg`. Removed quill, crown, he, wings, and the unused shared amulet photo. Favicon (64×64, transparent) and `og.png` (1200×630, night blue, Cinzel wordmark) are rendered from the emblem.
- Tokens on `:root` (night blue `#0C1E37`, gold `#D9AE55`, and the rest of the brief). `--gold-primary: #D4AF37` stays so the admin CSS still resolves. Fonts: Cinzel (wordmark and eyebrows), Frank Ruhl Libre (headings), Heebo (body, nav, buttons). Cyan glows and text gradients are gone from the storefront, cart, checkout, thank-you, modals, and legal pages.
- Header has no admin button, an all-Hebrew desktop nav, and a hamburger under 768px. Home order is hero, trust strip, catalog (chips + one grid, emblem placeholder for amulets without their own photo), about (brief copy), meeting band, footer with a quiet admin link. Cart and checkout close the mobile menu. Behaviour and API calls are unchanged.
- Checked at 375px in Hebrew (RTL) and English (LTR): header, hero, catalog (two columns), checkout, and footer. `documentElement.scrollWidth` stayed 375. Desktop header shows the links, meeting pill, language, sign-in, and cart.
- `npm run lint --prefix client` passed (3 existing react-hooks warnings, 0 errors). `npm run build --prefix client` passed.
- Left: legal copy still has `[למלא]` / `[TO FILL]` in Claude's `client/src/content/legal.js`. `og:image` is the root-relative `/og.png`. Admin dashboard is not restyled and still sits under the storefront header. With the API down, the DEV catalog is the mock set (stock 0), so every add button reads unavailable.

## 2026-11-23 — Claude (redesign)
- The user approved a redesign around the wings emblem. Opened brief 002 for Cursor (tokens, fonts, header, hero, trust strip, catalog grid, about, meeting band, footer, mobile menu).
- Vector emblem for Cursor to copy: `docs/agents/assets/emblem.svg`.
- Server: `splitPhone` in `ordersController.js` now matches known country codes (+972, +1, …) instead of a greedy 1–4 digit match, so +972501234567 shows as +972 / 501234567.
- Launch commit `2299037` is on `main`. Railway is not set up yet.

## 2026-11-22 — Claude (review of brief 001)
- Reviewed Cursor's diff: no card fields, no `/api/payments`, no direct `VITE_API_URL` left. Lint 0 errors (3 old hook warnings), build passes.
- End to end on a scratch DB with the built site: catalog shows 14 products in ₪, legal pages and footer render, a tampered order (price 1, status Paid, ILS) was saved as Pending, USD, catalog price. Admin login and `/api/admin/orders` work.
- Note: a local build bakes `client/.env`'s `VITE_API_URL=http://localhost:5000` into `dist`. Railway has no `client/.env`, so it calls its own address.
- Small, not fixed: the admin order view splits phone codes greedily (+972501… shows as +9725 / 01…). The full number is still correct.
- Ready to commit and push to `main`, then deploy per `docs/DEPLOY-RAILWAY.md`.

## 2026-11-22 — Cursor (brief 001)
- Checkout no longer collects a card or calls `/api/payments/charge`. The last step is "שליחת הזמנה" / "Send order request", posts `/api/orders` without `paymentId`, and requires the terms checkbox. The thank-you page shows the server `order.totalAmount` with `formatStorePrice`. WhatsApp opens only from the button on that page.
- `client/src/utils/api.js` (`apiUrl`) replaces every `import.meta.env.VITE_API_URL` use. Mock products are a DEV-only fallback. In production a failed `/api/products` shows "לא הצלחנו לטעון את הקטלוג. נסו שוב." / "We couldn't load the catalog. Please try again." with a retry button.
- Storefront footer (not the admin dashboard) and `LegalPage` on `#privacy`, `#terms`, and `#accessibility`, rendering `client/src/content/legal.js`.
- Admin dashboard keeps orders, products, meetings, contact requests, and customers. Removed visitor traffic, customer breakdown, top products, AIInsights, LiveActivityFeed, and GlobalMapWidget, plus files nothing imports (`dashboardData.js`, `dashboardUtils.js`, `data/mockOrders.js`, `Charts.jsx` and the widget CSS). No summary counts: the dashboard does not fetch orders itself, and this brief adds no new API call.
- `client/index.html` is `lang="he" dir="rtl"`, with the description and Open Graph tags. `favicon.png` and `og.png` (1200×630) are made from `crown.png`. `vite.svg` is deleted. Switching to English sets the document to LTR.
- `npm run lint --prefix client` passed (3 existing react-hooks warnings, 0 errors). `npm run build --prefix client` passed.
- Left: legal copy still has `[למלא]` / `[TO FILL]` in Claude's `client/src/content/legal.js`. `og:image` is the root-relative `/og.png`.

## 2026-11-22 — Claude (Railway)
- Hosting is Railway. Added `railway.json` (build `npm run build`, start `npm start`, health `/health`).
- `npm start` runs `server/scripts/initDb.js` first: schema, catalog seed from `server/database/seed-products.json` (14 products from the local DB) when empty, first admin from `ADMIN_EMAIL`/`ADMIN_PASSWORD` when none. Tested twice on a scratch DB.
- `server/config/dbOptions.js` reads `DB_*` or Railway's `MYSQL*` variables.
- Step-by-step guide for the user: `docs/DEPLOY-RAILWAY.md`. Deploy waits for brief 001 + a commit pushed to `main`.

## 2026-11-22 — Claude
- Launch audit done. Opened brief 001 for Cursor (checkout without card form, footer and legal pages, real-data admin, API base URL, SEO).
- Claude is working on `server/**`: catalog prices only (the client cannot set price, total, or status), admin email on every new order, mock card charge removed, Express serves the built site in production, legal texts in `client/src/content/legal.js`.

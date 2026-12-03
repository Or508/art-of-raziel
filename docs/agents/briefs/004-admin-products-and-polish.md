Status: done
For: cursor

# 004: Make the admin product screen work, English product names, finish the restyle

Raziel can now upload photos, but he still cannot change a price, a name, or add a product: in `ProductsManagement.jsx` the add, edit-save, and delete buttons are `TODO`s. The server side is done (below). This brief wires the screen to it, shows the English product names that are now in the database, and moves the last screens off the old cyan.

Ownership is in `docs/agents/README.md`. You own `client/**` except `client/src/content/**`. Do not edit `server/**`.

## What the server already does (Claude, done and tested)

All admin calls use `Authorization: Bearer <adminToken>` (same as the stock buttons).

- `GET /api/admin/products` (admin): every product **including hidden ones** (`is_active: 0`), ordered by id. Same row shape as `GET /api/products`.
- `POST /api/products` (admin), JSON. Required: `title` (Hebrew), `category`, `price_usd`. Optional: `title_en`, `description`, `description_en`, `stock`, `allow_preorder`, `is_active`. 201 `{ success: true, product }`.
- `PUT /api/products/:id` (admin), JSON, any subset of those fields. 200 `{ success: true, product }`. Hide a product with `{ is_active: false }`, show it again with `true`. **There is no delete**: past orders point at products, so a product is hidden, never removed.
- Field rules: `category` is exactly `מזוזות`, `קמיעות`, or `חותמים`. `price_usd` is a number 0–100000 (rounded to cents). `stock` is a whole number 0–100000. `allow_preorder` and `is_active` are booleans. Texts are trimmed; an empty optional text is saved as `null`. `title` max 255, descriptions max 2000. Unknown fields (for example `image_url`, `id`) are ignored.
- Errors: 400 `{ success: false, message, fields: ["price_usd", ...] }` lists the invalid fields. 401/403 not an admin, 404 no such product.
- Prices and totals now come from the API as **numbers** (`250`, not `"250.00"`) everywhere.
- Every product in the database now has `title_en` and `description_en` (filled from `server/database/seed-products.json`).

## 1. Admin products screen (`ProductsManagement.jsx`)

- Load the table from `GET /api/admin/products` instead of the storefront `products` prop, so hidden products show too. Normalize the rows the same way the storefront does (reuse or move `normalizeProductFromDB`/`productVisuals` into a shared util so photos, the illustration, and `mediaUrl` behave the same). Refetch after every save, hide/show, stock change, and photo change, and also call `refreshProducts` so the storefront updates.
- **Add product** opens the existing modal empty and calls `POST`. **Edit** opens it filled and calls `PUT` with only the fields that changed.
- The modal fields map to the API like this: Hebrew name → `title`, English name → `title_en`, Hebrew description → `description`, English description → `description_en`, category (a `<select>` with מזוזות / קמיעות / חותמים, shown in English as Mezuzahs / Amulets / Seals) → `category`, price → `price_usd`, stock → `stock`, pre-order checkbox → `allow_preorder`. Remove the modal's `status` and `image` fields (photos are handled in the table cell from brief 003).
- Price field label: he "מחיר בדולרים (USD)" / en "Price (USD)". Under it, a live line with the storefront price: he "באתר: {formatStorePrice(price, 'he')}" / en "On the site: {formatStorePrice(price, 'en')}", so Raziel sees what customers see.
- In the table the price column shows the USD price and, smaller and `--muted`, the site price (for example "$250" and "925 ₪").
- Replace the delete (trash) button with a hide/show toggle: he "הסתרה מהאתר" / "הצגה באתר", en "Hide from site" / "Show on site". Hidden rows are dimmed and carry a "מוסתר" / "Hidden" badge. Hiding asks for confirmation first ("להסתיר את {title} מהאתר? אפשר להחזיר אותו בכל רגע." / "Hide {title} from the site? You can show it again any time.").
- Validation in the modal before sending: Hebrew name required, price required and ≥ 0, stock a whole number ≥ 0. If the server still answers 400, mark the fields from `fields` and show he "יש לתקן את השדות המסומנים" / en "Please fix the marked fields". 401/403: "צריך להתחבר מחדש כמנהל" / "Please sign in again as admin". Other errors: "השמירה נכשלה, נסו שוב" / "Saving failed, please try again". Disable the save button while saving.
- Remove anything in this screen that shows invented data (for example the "Trending" badge from `sales24h`, which the API never sends).

## 2. English product names on the storefront

In `normalizeProductFromDB` (App.jsx), the English name and description come first from `dbProduct.title_en` / `dbProduct.description_en`, then from the matching mock (today's behaviour), then the Hebrew text. Hebrew stays `title` / `description`. Check the catalog, cart, checkout, and thank-you page in English.

## 3. Finish the restyle (brief 002 tokens)

These files still use the old cyan/neon colours and glows. Move them to the tokens from brief 002 (`--ground`, `--surface`, `--line`, `--gold`, `--ink`, `--text`, `--muted`, Frank Ruhl Libre headings, Heebo text, pill buttons, no glows):
- `ContactModal.css` (this one is on the storefront: the meeting form)
- `AdminDashboard.css`, `OrdersTable.css`, `OrderDetailsModal.css`, `ContactRequestsTable.css`, `ProductsManagement.css`

Status colours in the admin tables (pending, paid, shipped, …) may keep distinct hues, but muted ones that pass 4.5:1 contrast on `--surface`. The admin must stay usable at 375px (tables scroll inside their own box, not the page).

## Do not

- Do not edit `server/**`, `client/src/content/**`, or root files.
- Do not change the order payload or the checkout flow.
- Do not commit unless the user asks.

## Checks (run once, at the end)

```
npm run lint --prefix client
npm run build --prefix client
```

With the local server on 5000 and the site on 5173, as admin: add a product, edit its price and see the storefront price change, hide it and see it leave the catalog, show it again, then hide it again (leave the test product hidden; do not touch the real products' prices). Switch the site to English and see the English names. At 375px nothing scrolls sideways. Then add an entry at the top of `docs/agents/status.md` and set `Status: done` here.

## Questions

## Answers

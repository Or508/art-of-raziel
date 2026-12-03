Status: done
For: cursor

# 003: Upload a photo for each product from the admin

Today no product has a photo in the database. The storefront shows real photos only for the two mezuzahs and the Seal of Solomon (local files), and the emblem placeholder for every amulet. Raziel needs to upload a real photo per product himself, and until he does, amulets show an illustrative photo marked as such.

Ownership is in `docs/agents/README.md`. You own `client/**` except `client/src/content/**`. The server side is done (below). Do not edit `server/**`.

## What the server already does (Claude, done and tested)

- `PUT /api/products/:id/image`, admin only (`Authorization: Bearer <adminToken>`, the same token `ProductsManagement` already sends for stock). The request **body is the image file itself**, not form data, with `Content-Type` set to `image/jpeg`, `image/png`, or `image/webp`. Max 4 MB. The server checks the file's real signature.
  - 200 `{ success: true, image_url: "/api/products/3/image?v=1795467286044" }`
  - 401/403 not an admin, 404 no such product, 413 too large, 415 not JPEG/PNG/WebP.
- `DELETE /api/products/:id/image`, admin only. 200 `{ success: true, image_url: null }`.
- `GET /api/products/:id/image` is public and cached for a year. Every upload gets a new `?v=`, so the browser never shows an old photo.
- `GET /api/products` now returns that `image_url` for products with a photo, and `null` otherwise.

Note: `image_url` is a **relative** path (`/api/...`). In production the site and API share an address, so it works as is. In dev the site runs on 5173 and the API on 5000, so it must go through the API base.

## 1. Use the API base for product photos

Add to `client/src/utils/api.js`:

```js
// Product photos uploaded from the admin come back as "/api/products/:id/image?v=...".
export const mediaUrl = (url) => (url && url.startsWith('/api/') ? apiUrl(url) : url || null);
```

Use `mediaUrl(dbProduct.image_url)` in `normalizeProductFromDB` in `App.jsx` (where `let image = dbProduct.image_url || null;` is now), so the catalog, the cart, checkout, and the admin table all get a full URL.

## 2. Image order on the storefront card

For each product, in this order:
1. Its uploaded photo (`image_url`).
2. The existing local photo for the large mezuzah, the medium mezuzah, and the Seal of Solomon (keep that logic).
3. **New:** an amulet (category `קמיעות`) with neither shows the illustrative photo `docs/agents/assets/amulet-illustration.jpg`. Copy it to `client/src/assets/amulet-illustration.jpg`. Show it like any product photo (`object-fit: cover`, same 4:5 area), plus a small label over the bottom corner of the image on the inline-start side: he "תמונה להמחשה", en "Illustration only". Label style: 12px Heebo, `--text`, background `rgba(10,26,48,0.8)`, pill radius, `padding: 4px 10px`, 8px from the edges. The image's `alt` is the product title plus he " (תמונה להמחשה)" / en " (illustration)".
4. Anything else with no photo keeps the emblem placeholder from brief 002.

Mark the illustration in the normalized product (for example `imageIsIllustration: true`) instead of comparing file names, so the label shows wherever that image appears. In the cart and checkout thumbnails the label is not needed.

## 3. Upload in the admin products table (`ProductsManagement.jsx`)

In each row's image cell:
- Show the current photo (or the illustration with the same label, or the placeholder), 56×70.
- Under it, two small text buttons: "העלאת תמונה" / "Upload photo" (or "החלפת תמונה" / "Replace photo" when the product has its own photo), and, only when it has its own photo, "הסרה" / "Remove".
- Upload opens a hidden `<input type="file" accept="image/jpeg,image/png,image/webp">`. Also accept HEIC from phones only if the browser can decode it into a canvas; otherwise show the error below.
- **Before sending, shrink the photo in the browser:** draw it to a canvas so the longer side is at most 1600px (never enlarge), and export `image/jpeg` at quality 0.85 (`canvas.toBlob`). Respect the photo's EXIF rotation (`createImageBitmap(file, { imageOrientation: 'from-image' })` where supported). Send the resulting Blob as the body of `fetch(apiUrl(`/api/products/${id}/image`), { method: 'PUT', headers: { Authorization, 'Content-Type': 'image/jpeg' }, body: blob })`.
- While uploading, show a spinner in the cell and disable the buttons. On success, refresh the product list so the storefront and admin show the new photo right away (lift a `refreshProducts` callback from `App.jsx`'s `fetchProducts` through `AdminDashboard` to `ProductsManagement`; do not reload the page).
- Remove asks for confirmation first ("להסיר את התמונה של {title}?" / "Remove the photo of {title}?"), then calls `DELETE` and refreshes.
- Errors, shown in the row in Hebrew/English: 413 "התמונה גדולה מדי" / "The photo is too large"; 415 or a file the browser cannot read "אפשר להעלות רק JPG, PNG או WebP" / "Only JPG, PNG or WebP"; 401/403 "צריך להתחבר מחדש כמנהל" / "Please sign in again as admin"; anything else "ההעלאה נכשלה, נסו שוב" / "Upload failed, please try again".
- On phones the buttons must be at least 44px tall and the table must stay usable at 375px (the row can stack).

## Requirements

- Do not change any other API call or the order payload.
- Keep brief 002's look on the storefront. The admin table itself is not restyled in this brief, but the new controls use the tokens (gold text buttons, `--line` borders), not the old cyan.

## Do not

- Do not edit `server/**`, `client/src/content/**`, or root files.
- Do not commit unless the user asks.

## Checks (run once, at the end)

```
npm run lint --prefix client
npm run build --prefix client
```

With the local server on 5000 and the site on 5173: sign in as admin, upload a photo to one amulet, see it in the catalog without reloading, replace it, remove it, and see the illustration come back. Then add an entry at the top of `docs/agents/status.md` and set `Status: done` here.

## Questions

## Answers

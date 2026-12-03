Status: done
For: cursor

# 005: Finish the WhatsApp list (one CSS bug, leftover cart copy, accessibility)

Commit `a83c26d` works on the live site: "הוספה לרשימה" adds a piece, the header button opens the list, and "שליחת הרשימה לוואטסאפ" opens WhatsApp with `שלום רזיאל, אשמח לשמוע על:` and one `- name × qty` line per piece (checked on raziel.oryosef.dev with two mezuzahs). No prices anywhere on the storefront. This brief only finishes it.

Ownership is in `docs/agents/README.md`. You own `client/**`. Copy below is Claude's: use it exactly. Do not edit `server/**`. Do not change the WhatsApp message text or `selectionWhatsAppUrl`.

## 1. Bug: stray `}` in `client/src/App.css` (must fix)

Line 840, right after the new `a.cart-checkout-btn { ... }` block, has a second `}`. A top-level `}` makes the browser drop the next rule, which is `.cart-notification`. On the live site the "נוסף לרשימה" toast is in the DOM but not on screen. Delete the extra `}` and check that the toast shows at the bottom after "הוספה לרשימה".

## 2. Leftover cart copy (must fix)

The list still says "סל" / "cart" in the clear button and its confirm modal (`App.jsx` around lines 880–945).

| Where | Hebrew | English |
| --- | --- | --- |
| Clear button text | ניקוי הרשימה | Clear the list |
| Clear button `title` | remove the `title` attribute (the text says it) | |
| Modal title | לנקות את הרשימה? | Clear the list? |
| Modal body | כל היצירות יוסרו מהרשימה. | Every piece will be removed from the list. |
| Modal cancel / confirm | keep the existing button words | |
| Item count under the list | `יצירה אחת` / `N יצירות` | `1 piece` / `N pieces` |

Grep `client/src` for any other visible "סל" / "cart" / "Checkout" on the storefront and switch it to the list wording. CSS class names can stay.

## 3. Accessibility (must fix)

- Header list button: the `aria-label` hides the count badge. Use `הרשימה, ${n} יצירות` / `Your list, ${n} pieces` (and `הרשימה, ריקה` / `Your list, empty` at 0). Add `aria-expanded={showCart}`.
- "הוספה לרשימה" appears 14 times with the same name. Give each button `aria-label` starting with the visible text: `הוספה לרשימה: ${title}` / `Add to the list: ${title}`.
- "שליחת הרשימה לוואטסאפ" opens a new tab. Add a visually hidden `, נפתח בכרטיסייה חדשה` / `, opens in a new tab` inside the link (keep the visible text first).
- The `×` close button needs `aria-label="סגירת הרשימה"` / `"Close the list"`.
- The toast: render one container with `role="status"` that is always in the DOM, and put the text in it only while the toast is shown, so screen readers announce "נוסף לרשימה".
- When the list opens, move focus into it (the heading or the close button); `Escape` closes it and returns focus to the header button.
- Targets stay at least 44px on a phone (the `+`, `-`, and remove buttons in the list included).

## 4. Optional, only if 1–3 are done

- The header icon is still a shopping cart. A list or bookmark outline in the same stroke style would match "הרשימה" better.
- `CheckoutPage`, `ThankYouPage`, `showCheckout`, and `completedOrder` are no longer reachable from the storefront. Remove them from `App.jsx` and delete the two components and their CSS if nothing else imports them. Do not touch the admin orders screens: old orders stay readable.

## Open question for the user (do not block on it)

Out-of-stock pieces: `addToCart` still caps the quantity at the stock count, so a piece with stock 0 and no pre-order cannot go on the list. With no ordering on the site, should a customer be able to ask about it anyway? Until the user answers, keep the current behaviour.

## Done when

- `npm run lint --prefix client`: 0 errors. `npm run build --prefix client` passes.
- At 375px in Hebrew and English: add two pieces, see the toast, open the list, change a quantity, clear the list through the modal, add again, and check the WhatsApp link text. No sideways scroll.
- Append your entry to `docs/agents/status.md` and set this brief to `Status: done`.

## Questions

## Answers

Yes. A piece with no stock can still go on the list. The list is a question for Raziel, not an order, so the stock cap was removed from adding and from changing the quantity.

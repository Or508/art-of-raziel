Status: done
For: cursor

# 006: The list panel on a phone, and one count label

Brief 005 is reviewed and closed (see `status.md`). Two things are left, both found on the live site at 375×812.

Ownership is in `docs/agents/README.md`. You own `client/**`. Do not edit `server/**`.

## 1. The list heading and close button sit under the site header (must fix)

At 375px, open the list. The panel's own header (the "הרשימה" heading and the `×` "סגירת הרשימה" button) is hidden behind the site header: you see the logo, the burger, and the list button where the panel's heading should be, and the first thing visible in the panel is the line under its header. The close button is in the accessibility tree but not on screen, and focus moves to a heading nobody can see.

On paper `.cart-overlay` (fixed, `z-index: 50`) should cover `.site-header` (sticky, `z-index: 40`), so check in devtools what actually paints the header on top (a later rule, a stacking context, or the overlay's position). Fix it so that on a phone the panel's heading and `×` are fully visible. Either the panel covers the whole screen, header included, or it starts below the site header. Do whichever keeps the list button usable to close it. Check RTL and LTR.

## 2. Count label for one piece (must fix)

The header list button reads "הרשימה, 1 יצירות" / "Your list, 1 pieces". Use the same singular rule as the count under the list (`App.jsx` around line 843):

| Count | Hebrew | English |
| --- | --- | --- |
| 0 | הרשימה, ריקה | Your list, empty |
| 1 | הרשימה, יצירה אחת | Your list, 1 piece |
| n | הרשימה, n יצירות | Your list, n pieces |

## Done when

- `npm run lint --prefix client`: 0 errors. `npm run build --prefix client` passes.
- At 375×812, in Hebrew and English: open the list and see its heading and `×` with nothing on top of them; tap `×` and the list closes; add one piece and the list button's name says one piece.
- Append your entry to `docs/agents/status.md` and set this brief to `Status: done`.

## Questions

## Answers

# Kladi Urban Wear

A clothes rack you swipe through, and a design studio. Plain files, no build step.

- `config.js`: WhatsApp number, prices, delivery fees, bulk discounts, till number, logo. **This is the file to edit.**
- `orders.html`: the private office page: orders, invoices, margins, prices and settings, with Google sign-in for the owner. Prices saved there replace the ones in `config.js`.
- `pattern.webp`: the Kladi pattern print.
- `design.js`: printing and artwork, shared by the shop and the orders page.
- `app.js`: the app itself. The pieces on the rail are in the list called `DROP`.
- `packs/`: studio renders of each garment from the front, back and side, split into layers (light, sheen, masks, hanger, shadow). The tee and jersey come from a studio photo of a blank tee, the rest from simulated cloth in Blender. The older `photos/` folder and `garments.js`, `engine.*` files are no longer used.
- `photos.js`: light levels and print positions for those photos.
- `photo.js`: puts any colour and print onto the garment photos.
- `nairobi.webp`, `matatu.webp`: the two illustrated prints. `wall.webp`: the background.
- `orders.min.js`: built from `orders.source.js`, `store.js`, `money.js` and `invoice-pdf.js` with the Firebase SDK (Apache 2.0 licence) and jsPDF (MIT licence).
- `fonts.css`: built-in fonts, so the app works offline (open font licences).

## GitHub Pages
Settings > Pages > Deploy from a branch > `main`, folder `/ (root)`.

## Firebase Hosting
Run these in this folder on your computer:

    npm install -g firebase-tools
    firebase login
    firebase deploy --only hosting --project YOUR-PROJECT-ID

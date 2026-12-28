# Kladi Urban Wear

A 3D clothes rail and design studio. Plain files, no build step.

- `config.js`: WhatsApp number, prices, delivery fees, bulk discounts, till number, logo. **This is the file to edit.**
- `orders.html`: the private office page: orders, invoices, margins, prices and settings, with Google sign-in for the owner. Prices saved there replace the ones in `config.js`.
- `pattern.webp`: the Kladi pattern print.
- `design.js`: printing and artwork, shared by the shop and the orders page.
- `app.js`: the app itself. The pieces on the rail are in the list called `DROP`.
- `garments.js`: cloth meshes, made by simulating each garment on a hanger.
- `engine.min.js`: the 3D renderer, built from `engine.source.js` with three.js (MIT licence).
- `orders.min.js`: built from `orders.source.js`, `store.js`, `money.js` and `invoice-pdf.js` with the Firebase SDK (Apache 2.0 licence) and jsPDF (MIT licence).
- `fonts.css`: built-in fonts, so the app works offline (open font licences).

## GitHub Pages
Settings > Pages > Deploy from a branch > `main`, folder `/ (root)`.

## Firebase Hosting
Run these in this folder on your computer:

    npm install -g firebase-tools
    firebase login
    firebase deploy --only hosting --project YOUR-PROJECT-ID

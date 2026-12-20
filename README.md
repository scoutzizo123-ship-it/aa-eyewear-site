# AA EYEWEAR

Online store for AA EYEWEAR (Marrakech, Morocco). A plain static website: HTML, CSS and JavaScript only. No build step, no server, no external services. Orders are sent through WhatsApp.

## Project structure

```
index.html            Page structure
css/styles.css        All styling
js/products.js        Product list (names, prices, tags, images)
js/app.js             Shop logic: filters, bag, WhatsApp order, menu
js/chat.js            Help chat ("Ask us")
assets/images/        Hero and product photos (see the README inside)
assets/icon-*.png      Browser tab and phone home-screen icon (your logo)
.nojekyll             Tells GitHub Pages to serve files as they are
```

## Preview on your computer

Open a terminal in this folder and run:

```
python3 -m http.server 8000
```

Then open http://localhost:8000. (Opening `index.html` by double-click also works.)

## Common edits

**Products and prices** — edit `js/products.js`. Each product has a name, price, tag (`black`, `metal`, `clear`) and image path.

**Delivery fees** — change the `DELIVERY` list at the top of `js/app.js` (Marrakech is free, outside Marrakech is 25 DH), and the text in the black bar at the top of `index.html`.

**Help chat ("Ask us")** — a simple question-and-answer assistant in `js/chat.js` (English, French, Arabic). It has no AI service and no server. Edit the texts in `ANSWERS`, and add new questions in `INTENTS`. Keep the prices and delivery fees at the top of that file in sync with the shop. Anything it cannot answer is sent to WhatsApp.

**WhatsApp number** — change `WHATSAPP_NUMBER` at the top of `js/app.js`, and the Contact and no-JavaScript links in `index.html` (search for `wa.me`). Use the international format without `+`, for example `212656405188`.

**Photos** — put your own images in `assets/images/` using the exact filenames listed in `assets/images/README.md`. No code changes are needed.

**Footer text** — in `index.html`. The year updates automatically.

## Deploy on GitHub Pages

1. Create a new repository on github.com (public).
2. Upload all files and folders from this project to the repository root (so `index.html` is at the top level). Keep the folder names and lowercase filenames exactly.
3. Go to **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
5. After a minute the site is live at `https://YOUR-USERNAME.github.io/YOUR-REPO/`.

All paths in the project are relative, so it works under that sub-address and with a custom domain (Settings → Pages → Custom domain).

## After going live

- Replace the placeholder photos with your real ones.
- Add a link-preview image: uncomment and fill in the `og:image` line in the `<head>` of `index.html` using your full site address.

## Licence

All rights reserved by AA EYEWEAR / Azdine AA unless you choose another licence. Add a `LICENSE` file if you want to publish under one.

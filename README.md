# AnfiSkin

A premium e-commerce landing page for a skincare brand. Built with React 18, Vite, Tailwind CSS and GSAP.

```bash
npm install
npm run dev      # local dev server
npm run build    # production build in dist/
```

## Sections

1. **Preloader**: stepped counter, photo hard-cuts and blur in/out. It runs at 1/5 speed on return visits.
2. **Header**: a pill with a scrambling Menu/Close label, a blush/night theme toggle and live scroll %. Next to it sit a bag button with a count, and a "Shop now" pill.
3. **Hero**: eight product and model photos orbit the headline, with a looping category chip list.
4. **Best sellers / sets**: a tabbed 4-up product grid. Hovering a card swaps in a lifestyle image and shows add-to-bag.
5. **Categories**: three full-height video cards (face, beauty tools, body) with vertical labels.
6. **Philosophy**: a masked phrase crawl and an "As featured in" marquee.
7. **Community**: a full-bleed panel with a hero product card and a shop-the-look grid.
8. **Four-step ritual**: pinned pastel slides that tip back in 3D as you scroll.
9. **Personalised plan**: a three-question skin quiz that recommends a product.
10. **Reviews**, **newsletter** and **footer**.
11. **Product pages** at `/products/<id>`: an image gallery (swipeable on phones), quantity and add-to-bag, ingredient and how-to-use sections, "complete the ritual" suggestions, reviews and a sticky add-to-bag bar on mobile.
12. **Cart drawer**: quantities, a free-delivery progress bar, an upsell and a link to checkout. The bag is saved in localStorage.
13. **Checkout** (`/checkout`): guest checkout (Google's One Tap offers an optional sign-in); enter delivery details (division, district, area, address) and choose inside or outside Dhaka delivery. Payment is **cash on delivery** only. Delivery details are remembered for next time.
14. **My account** (`/account`): Google profile, sign out, and orders placed from this device.

Prices are in Bangladeshi taka. Delivery is ৳70 inside Dhaka and ৳130 outside, free over ৳3,000 (set in `src/data.js`).

All brand, product, press and reviewer names are invented. Reduced-motion preferences turn off the preloader, the scroll-pinned slides and the looping animations.

## Setting up ordering (Google sign-in + Google Sheet)

There is no database yet. Customers can check out as guests or sign in with Google (optional), and each order is checked on the server and added as a row to a Google Sheet you own.

**1. Google sign-in.** In [Google Cloud Console](https://console.cloud.google.com) → APIs & Services:
- *OAuth consent screen*: External, app name, support email, then **Publish app** (in "Testing" mode only 100 listed test users can sign in).
- *Credentials → Create credentials → OAuth client ID → Web application*. Under **Authorized JavaScript origins** add the live address, the preview address and `http://localhost:5173`. No redirect URI is needed.
- Put the Client ID in Vercel as `VITE_GOOGLE_CLIENT_ID`. It is public; no client secret is used.

**2. Orders sheet.**
- Create a Google Sheet, open **Extensions → Apps Script**, paste `docs/apps-script.gs`, and set `TOKEN` to a long random text.
- **Deploy → New deployment → Web app**, *Execute as: Me*, *Who has access: Anyone*. Authorise it, then copy the web app URL.
- In Vercel add `ORDERS_SHEET_URL` (the web app URL) and `ORDERS_SHEET_TOKEN` (the same random text, type *Sensitive*), then redeploy.

Each order becomes a row with order ID, Dhaka time, status, customer details, items and totals. Change the *Status* column as you call, ship and deliver.

**Welcome email.** The first time someone signs in, `api/welcome.js` verifies their Google token and asks the same script to add them to a *Customers* tab and send a one-time "Welcome to AnfiSkin" email from your Gmail (display name "AnfiSkin"). Anyone already in the tab never gets it twice. Gmail allows about 100 such emails a day (1,500 on Google Workspace); if the limit is hit, the *Welcome email* column says so. Run `testWelcome` in the Apps Script editor to send yourself a preview.

How it stays safe: when a customer is signed in, the browser sends Google's signed ID token with the order and `api/orders.js` verifies it against Google's keys and this site's Client ID before recording their email. Prices and delivery are recalculated on the server. The sheet only accepts requests carrying `ORDERS_SHEET_TOKEN`.

"My account" shows the customer's Google profile and the orders placed from that device. Saved delivery details are kept on the device.

For local development, copy `.env.example` to `.env.local` and run `npm run dev`. The `/api` functions run inside the dev server.

## Media and performance

Photos are pre-cut from the generated image sheets into one WebP per photo at 480 and 960 px (`public/img`, made by `scripts/cut-images.py`) and lazy-loaded with `srcset`. Category videos are compressed 720p H.264 files in `public/video`, each with a poster image. They load only when scrolled near and pause off-screen. The home page downloads about 0.6 MB on first view. `vercel.json` sets long cache headers and the rewrites that make page URLs work.

To regenerate the images after changing the sheets:

```bash
python3 scripts/cut-images.py <folder-with-sheet-pngs>
```

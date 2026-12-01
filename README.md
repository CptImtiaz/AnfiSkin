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
13. **Checkout** (`/checkout`): sign in with Google or an emailed link, then enter delivery details (division, district, area, address) and choose inside or outside Dhaka delivery. Payment is **cash on delivery** only. Delivery details are remembered for next time.
14. **My account** (`/account`): the customer's orders and their status.
15. **Orders admin** (`/admin`): for emails listed in `ADMIN_EMAILS`. Shows new orders, cash to collect, and lets you change each order's status (pending → confirmed → shipped → delivered, or cancelled).

Prices are in Bangladeshi taka. Delivery is ৳70 inside Dhaka and ৳130 outside, free over ৳3,000 (set in `src/data.js`).

All brand, product and press names are invented. Photos are cells cropped in the browser from generated image sheets (`src/sheets.js`, `src/components/Ph.jsx`). Reduced-motion preferences turn off the preloader, the scroll-pinned slides and the looping animations.

# Buttercreme website

React + Vite, GSAP ScrollTrigger, Lenis and Motion (Framer Motion).

## Run it

    npm install
    npm run dev      # local preview
    npm run build    # finished site in /dist, upload that folder to any host

## Before launch

Open `src/data/site.js`:

| Setting | What to add |
| --- | --- |
| `url` | The site's public address, e.g. `https://buttercreme.in/`. Needed for the photo in WhatsApp/Instagram link previews, the canonical link and `sitemap.xml`. Rebuild after setting it. |
| `whatsappNumber` | Digits only with country code. The order button then opens the Buttercreme chat directly. |
| `deliveryNote` | Delivery areas and charges, once confirmed. |
| `leadDays` | Days of notice needed. `1` (the default) makes tomorrow the earliest date; `0` allows same-day orders. |
| `fssai` | FSSAI registration or licence number, shown in the footer. |
| `craftVideo` | A baking clip. Put the .mp4 in `public/video`, keep it under about 4 MB. |
| `reviews` | Real customer reviews. The section changes to show them automatically. |

Products, sizes and prices are in `src/data/products.js`.

## Photos

Photos live in `public/img` as WebP, in two sizes each (`name-420.webp`, `name-900.webp`).
Tub photos are square, shot from above, with the background removed.
Pistachio Kunafa, KitKat Truffle and Oreo (`photo: 'menu'`) use the artwork from the menu
poster. Replace them with real photographs when there are some.

## Good to know

- The hero is one photograph, relit live in WebGL (`src/lib/heroGL.js`). Without WebGL the plain photo shows.
- Visitors who ask their device for reduced motion get a still version with no pinned scenes.
- The cart and form are kept only in the visitor's own browser. Saved items that are no
  longer on the menu, and dates that have passed, are dropped when the page loads.
- `seo.js` writes the link-preview tags, Google's business details (with the menu and
  prices from `products.js`), `robots.txt` and `sitemap.xml` at build time.

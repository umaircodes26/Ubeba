# Ubeba storefront

An interactive assessment storefront for Ubeba Limited. It includes a single configurable ube powder product, recipe journal, wholesale registration and ordering, gift cards, account and order history, checkout, contact, FAQ and policy pages.

## Run locally

Use Node.js 20.19+ on the Node 20 release line, or Node.js 22.12+.

```sh
npm ci
npm run dev
```

Vite prints the local URL, usually `http://localhost:5173`.

```sh
npm run build
npm run preview
```

The build generates `dist/`, including route-specific entry files for direct links on a static host. Serve it at the root of its domain by default and configure your host to use `404.html` for missing paths. Set `UBEBA_BASE` to a path with leading and trailing slashes for a subdirectory deployment. The GitHub Pages workflow derives it from the Pages configuration.

## Browser tests

```sh
npm run build
npx playwright install chromium
npm test
```

The suite runs against the production build at `127.0.0.1:4173`. It uses installed Chrome automatically at the standard Windows location when present. Set `CHROME_PATH` to use another Chrome executable. Tests cover the full public route inventory and key shopping flows at desktop, laptop, tablet and mobile sizes. The desktop 3D test uses Chromium’s software WebGL renderer, and the suite exercises reduced-motion and mobile fallbacks.

With Docker Desktop running, use Compose to build the static site, serve it with Nginx, and run the same Playwright suite in a container.

```sh
docker compose --profile test up --build --abort-on-container-exit --exit-code-from tests
```

To inspect the site in a local browser, run `docker compose up --build site` and open `http://127.0.0.1:4173`.

## Demo behaviour

| Feature | Behaviour |
| --- | --- |
| Retail prices | £12.99 for 100 g, £24.99 for 200 g as two 100 g pouches, and £36.99 for 300 g as three 100 g pouches. These match Ubeba’s published listings. The 1 kg retail option uses a clearly marked **£79.99 demo price**. |
| Checkout | A preset customer and £3.99 UK delivery example for physical goods. Gift-only orders use simulated digital delivery. Orders are stored locally and no payment is collected. |
| Gift cards | Preset values follow the published store. The custom-value range of £1–£500 is a demo validation rule. The demo records gift cards as order items, with no emailed codes, balances or redemption. |
| My Account | One-click entry to a sample profile. The account and sample order history persist in the same browser. |
| Wholesale | £60/kg standard, £55/kg from 15 kg and £50 for the first 1 kg trial, based on Ubeba’s published trade page. Sample registration starts as pending. Use **Simulate approval** to try approved pricing and submit a local trade order. The demo uses a 500 kg input limit. |
| Contact | A preset sample form simulates submission. The email link opens the visitor’s mail client for real enquiries. |

To restart the demo, clear the site data for the local URL. The app uses one local storage key, `ubeba-demo-v1`. It does not collect names, contact details, payment credentials or real delivery addresses.

## Project layout

- `src/catalog.js` contains the catalog, price rules and business details.
- `src/store.js` contains the local commerce state and persistence.
- `src/routes.js` maps public pages, recipes and policy sources.
- `src/views.js` and `src/commerce.js` contain reusable storefront views. `src/main.js` handles navigation, events and interaction state.
- `src/published-content.json` contains the existing policy, FAQ and recipe text used by the views.
- `src/motion.js` runs GSAP reveals and loads the Three.js glass and pouch scenes. The hero uses separate optical passes to refract the studio, liquid and ice. Rendering pauses offscreen. Small screens, reduced-motion settings, data-saving devices and browsers without WebGL use the original photos.
- `src/latte-video.js` loads the silent, chaptered recipe video on approach and keeps the video download deferred until playback or chapter selection. The four scenes use animated photorealistic stills.
- `public/assets/` contains local copies of Ubeba’s imagery and a pack-front texture prepared from the hero photograph. The underside and back of the 3D pouch are assessment approximations. Fonts come from local Fontsource packages.
- `scripts/static-routes.mjs` writes the direct-link entries after the Vite build.
- [WooCommerce migration plan](MIGRATION.md) covers staging, data mapping, limits and cost drivers.

## Content verification

Brand imagery, product information, recipes and policies come from [Ubeba’s public store](https://www.ubeba.co.uk/). The published prices are on the [shop](https://www.ubeba.co.uk/our-ube) and [wholesale](https://www.ubeba.co.uk/contact-8) pages. The [blog index](https://www.ubeba.co.uk/blog) and public Wix post sitemap identify the recipe articles. Each reproduced article and policy links to its source page. The cookie recipe has a typographic card because its source page has no cover image.

The live footer lists the VAT number as **505510628**. Some published policy pages list **8202601419**. The demo reproduces those respective values. Ubeba should reconcile them before launch.

The [MIDORI case study](https://glancesoul.com/en/concepts/midori/) and [live concept](https://glancesoul.com/concepts/midori/app/index.html) informed the scroll-driven pacing and product storytelling.

## Typography and font files

The live site uses VAG Rounded Next for its navigation and branded display headings, League Spartan for editorial headings, Nunito Sans for much of its editorial copy, and Arial in parts of its store. The local project includes open-source League Spartan and Nunito Sans with their licences in `public/licenses/`. Arial uses the system font.

The navigation uses an installed copy of VAG Rounded Next when available and falls back to the bundled League Spartan webfont. A licensed VAG Rounded Next webfont is needed to render that typeface for every visitor. [Wix font terms](https://support.wix.com/en/article/wix-editor-changing-your-text-font) · [Monotype webfont listing](https://www.myfonts.com/collections/vag-rounded-next-font-monotype-imaging/)


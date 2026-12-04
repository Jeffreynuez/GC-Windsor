# GC Windsor

The GC Windsor storefront — a static, data-driven site managed by the standalone
JRD CMS at **https://jrd-animation-cms.vercel.app/admin** and deployed on Vercel.

Rebuilt out of Squarespace (July 2026). Design: vanilla HTML/CSS/JS, no framework,
no client-side rendering of content — `scripts/build.js` renders every page from
`data/*.json` at deploy time.

## Structure

```
data/
  _schema.json     Drives the CMS content-manager drawer.
  pages.json       Global chrome + all page copy (home, shop, about, contact).
  products.json    The 6 combos, sizes, and the sales kill-switch.
  swapper.json     The Customizer — 12 GC Knots × 6 GC Ties.
  gallery.json     The gallery mosaic.
  theme.json       Design tokens -> compiled to assets/css/theme.css.
scripts/
  build.js         Renders data -> HTML. Stamps data-edit hooks for the editor.
assets/
  css/main.css     Site styles (theme.css is GENERATED — do not hand-edit).
  js/main.js       Behavior + the ?edit=1 visual-editor bridge.
api/
  checkout.js      Stripe Checkout session. Dormant while sales are paused.
vercel.json        buildCommand: npm run build, cleanUrls
```

Run `npm run build` to regenerate the HTML.

## Media

Since December 2026 the site serves every image and video **from this repo**
(`assets/media/`, on Vercel), not from Cloudinary. The shared Cloudinary free
plan had run out of room once the client sites grew. The originals stay on
Cloudinary (cloud `dlgc3fj6w`, folder `gcwindsor/`) as the source and backup.

How it fits together:

- In the data files media is still written as `CDN:gcwindsor/<public_id>`, and
  `build.js` still works out the Cloudinary URL for each size it needs
  (`f_auto,q_auto` + sizing). It then swaps that URL for the local copy listed in
  `data/media.json`.
- `npm run media` (`scripts/media.js`) makes those local copies. It lists every
  URL the build uses plus the sizes `main.js` asks for (customizer layers at 800,
  1200 and 1600; spin frames at 800 and 1200), downloads each original once
  (no Cloudinary transformations), makes the same version with sharp (WebP,
  or JPEG for the share image), and rewrites `data/media.json`. Videos are
  copied as Cloudinary delivered them. It needs sharp: `npm i --no-save sharp`.
- Pictures uploaded through the CMS since then go to the shared Vercel Blob
  store (`jrd-cms-media`, folder `gcwindsor/`) and need no extra step: the data
  files hold their https URL, and `build.js` sends them through Vercel's image
  resizer (`/_vercel/image`, set up under `images` in `vercel.json`) at the
  width each spot asks for. Customizer layers follow the 800/1200/1600 rule in
  `main.js` as 828/1280/1600, the resizer's nearest sizes.
- A Cloudinary picture picked from the CMS library's Older tab is the
  exception: the build lists it, and it loads from Cloudinary until you run
  `npm run media`, then `npm run build`, and commit `assets/media/` and
  `data/media.json`.

The hero autoplays `gcwindsor/video/hero-promo-1080` — silent, looping, with a
720p source swapped in under 860px and a poster frame so nothing flashes.

## The Customizer

The centerpiece. A base photo of the model (`swapper/main`) with a **tie layer**
and a **knot layer** stacked on top as transparent PNGs. All three share the same
7010×4674 frame, so they register exactly, with no manual alignment.

Since December 2026 the choices live **on the photo**, the same press and hold
rings as Emmanuel Menswear's Build your look: press and hold the knot or the tie
and its colors bloom round the finger; slide to one and the photo wears it at
once; let go to keep it, or let go away from the ring to leave it as it was.
The knot opens in two steps (Solid, then Two-tone); when a second knot or tie
design goes on sale, the first step becomes the designs. A tap shows a dot on
each piece and a short tip; the dots are also the keyboard's way in (Enter opens
the same ring as a menu). Designs marked `coming-soon` are listed under the panel.
The words on the rings are `rings` in `swapper.json` (CMS: Press and hold rings).

12 knots × 6 ties = **72 combinations**. Adding a new knot or tie is a new entry in
`swapper.json` plus its PNG on Cloudinary, then `npm run media` — no code changes.

## Sales are PAUSED

`products.json` has `"salesPaused": true`, and every product's `status` is
`"coming-soon"`. Product pages show a *Coming soon* badge and a notify-me field
instead of Add to Cart, and `api/checkout.js` refuses to create a session. Nothing
can be bought by accident.

### To start selling again

1. Create the products and prices in Stripe (one price per size).
2. Paste the price ids into `products.json` → `stripePriceIdRegular` /
   `stripePriceIdTall` (editable in the CMS).
3. Add `STRIPE_SECRET_KEY` to the Vercel project's environment variables.
4. Set `salesPaused` to `false`, and each product's `status` to `live`.
5. **Redeploy** — Vercel bakes env vars at deploy time.

You can switch products on one at a time; `salesPaused` is a global override.

## Forms

The newsletter and contact forms use **Web3Forms**. Until an `accessKey` is set in
`pages.json` they run in demo mode (they show a thank-you but send nothing). Create
a key at web3forms.com and paste it into `home.newsletter.accessKey` and
`contact.accessKey` via the CMS.

## Deploying

Claude edits files host-side; Jeffrey runs git:

```bash
git pull --no-rebase --no-edit
git add -A
git commit -m "..."
git push
```

Vercel rebuilds on push. The CMS commits directly to this repo, so always **pull
before you commit** — your local copy will otherwise be behind.

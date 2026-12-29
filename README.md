# Du_duu Foods

Minimal, fast one-page website for **Du_duu Foods** (Foods by Du_Duu), Ile-Ife, Osun State.
Tagline: **Buy. Eat. Repeat.**

Asun, shawarma, pasta, smokey jollof, village rice, fries + wings.
Takeout and delivery Monday–Saturday from Asherifa Estate (opposite Dynamic
Christian Assembly) and the Students Union Building, OAU Ile-Ife.
Orders: WhatsApp / call 0813 909 8989 · duduyemitomisin@gmail.com

## Stack

Plain HTML, CSS and vanilla JS — no framework, no build step, no web fonts.
Scroll-reveal and parallax animations use `IntersectionObserver` and
transform-only updates, with `prefers-reduced-motion` respected.

Food photos are compressed WebP images wrapped in SVG files under `assets/`
so the whole site, images included, can live in this repository as text and
deploy anywhere static. Each image is lazy-loaded except the hero, and
`vercel.json` caches assets immutably.

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy

Deployed on Vercel from this repository. Pushing to `main` redeploys.

## Editing the menu

Menu items and prices live in `index.html` under the `<!-- MENU -->` section.
Each item links to WhatsApp with the order pre-filled — update the price in
both the visible text and the `wa.me` link text.

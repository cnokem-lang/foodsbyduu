# Du_duu Foods

One-page website with basket ordering for **Du_duu Foods** (Foods by Du_Duu),
Ile-Ife, Osun State. Tagline: **Buy. Eat. Repeat.**

Asun, shawarma, pasta, smokey jollof, village rice, fries + wings.
Takeout and delivery Monday–Saturday from Asherifa Estate (opposite Dynamic
Christian Assembly) and the Students Union Building, OAU Ile-Ife.
Orders: WhatsApp / call 0813 909 8989 · duduyemitomisin@gmail.com

## How ordering works

Customers add dishes to a basket, choose pickup (either stand) or delivery,
then send the order on WhatsApp with items, total and details pre-filled.
Bulk and catering requests work the same way, with a menu-price estimate.
There is no online payment or account system — customers pay on collection
or delivery, and Du_duu confirms delivery fees and bulk prices on WhatsApp.

## Stack

Plain HTML, CSS and vanilla JS — no framework, no build step. Fonts are
embedded in `styles.css`; food photos are compressed JPEGs wrapped in SVG
files under `assets/`, so the whole site lives in this repository as text
and deploys anywhere static. `vercel.json` caches assets immutably.

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy

Static site; pushing to `main` updates the repository. A Vercel project
importing this repo will redeploy automatically once connected.

## Editing the menu

Menu items and prices live in the `MENU` array at the top of `app.js`.
Update the price there and it flows into the menu, basket and WhatsApp order.

# Dried Flower International

Website for Dried Flower International (Kolkata, since 1997), built with Next.js (App Router) and TypeScript. Every page is pre-rendered as static HTML.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm start          # serve the production build
npm run typecheck
```

## Pages

| URL | Page |
| --- | --- |
| `/` | Home |
| `/collections` | All products |
| `/collections/<id>` | One collection: `bouquet-decor`, `curls-cones`, `exotics`, `potpourri`, `shola` |
| `/products/<id>` | One product (172 pages) |
| `/customisation/pine-cones`, `/customisation/bleaching-colouring`, `/customisation/flocking` | Customisation |
| `/process`, `/about`, `/contact` | Company pages |

Links from the old single-page site (`/#p-blue-pine`, `/#contact`, …) are forwarded to these addresses.

## Structure

| Path | What it is |
| --- | --- |
| `app/layout.tsx` | `<html>`/`<head>`: site-wide metadata, fonts (Bodoni Moda + Jost via `next/font`), pre-paint theme script, site chrome |
| `app/**/page.tsx` | One file per route; each renders `components/View.tsx` with its route key |
| `app/sitemap.ts`, `app/robots.ts`, `app/manifest.ts` | `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest` |
| `app/globals.css` | All site styles |
| `components/SiteShell.tsx` | Header, menus, search overlay, footer, enquiry drawer, lightbox, toasts |
| `components/View.tsx` | Server-rendered page body plus its structured data (JSON-LD) |
| `lib/views.ts` | Page templates, collections, hero slides, signature pieces, customisation options |
| `lib/site.ts` | Browser behaviour: navigation, enquiry list, configurator, filters, search, theme, scroll effects |
| `lib/seo.ts` | Page titles, descriptions, canonical URLs, social cards and structured data |
| `lib/routes.ts` | URL scheme |
| `lib/products.ts` | Product catalogue |
| `public/img/` | Product photos; `public/img/studio/` holds studio and facility photos |

## Editing content

- **Products:** edit `lib/products.ts`. Each product's `imgs` / `extra[].f` values are image names under `public/img/` (without `.webp`). New products get their own page, sitemap entry and metadata automatically.
- **Collections, hero slides, signature pieces:** `COLS`, `HERO` and `SIGNATURE` at the top of `lib/views.ts`.
- **Customisation options (finishes, sticks, lengths, bunches):** the "customisation options" block in `lib/views.ts`.
- **Search titles and descriptions:** `lib/seo.ts`.

The visitor's enquiry list and light/dark preference are saved in the browser (`localStorage` keys `dfi-enquiry` and `dfi-theme`).

## Deployment settings (SEO)

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public address used in canonical URLs, the sitemap and social cards. Defaults to `https://driedflowersintl.com`; set it if the live address differs (e.g. `https://www.driedflowersintl.com`). |
| `GOOGLE_SITE_VERIFICATION` | Optional. The code from Google Search Console's "HTML tag" verification method. |
| `BING_SITE_VERIFICATION` | Optional. The code from Bing Webmaster Tools' meta-tag verification. |

After the site is live, submit `https://<your domain>/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

# Dried Flower International

Website for Dried Flower International (Kolkata, since 1997), built with Next.js (App Router) and TypeScript.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm start          # serve the production build
npm run typecheck
```

## Structure

| Path | What it is |
| --- | --- |
| `app/layout.tsx` | `<html>`/`<head>`: metadata, fonts (Bodoni Moda + Jost), pre-paint theme script |
| `app/page.tsx` | Renders the site shell |
| `app/globals.css` | All site styles |
| `components/SiteShell.tsx` | Header, navigation, search overlay, footer, enquiry drawer, lightbox, toasts |
| `lib/site.ts` | Hash router and views (`#home`, `#collections`, `#c-<collection>`, `#p-<product>`, `#about`, `#process`, `#pine`, `#bleaching`, `#flocking`, `#contact`), enquiry list, configurator, search, theme toggle, scroll effects |
| `lib/products.ts` | Product catalogue (172 products) |
| `lib/types.ts` | Shared types |
| `public/img/` | Product photos; `public/img/studio/` holds studio and facility photos |

## Editing content

- **Products:** edit `lib/products.ts`. Each product's `imgs` / `extra[].f` values are image names under `public/img/` (without `.webp`).
- **Collections, hero slides, signature pieces:** `COLS`, `HERO` and `SIGNATURE` at the top of `lib/site.ts`.
- **Customisation options (finishes, sticks, lengths, bunches):** the "customisation options" block in `lib/site.ts`.

The visitor's enquiry list and light/dark preference are saved in the browser (`localStorage` keys `dfi-enquiry` and `dfi-theme`).

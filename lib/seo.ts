/*
 * Search metadata: page titles and descriptions, canonical URLs, Open Graph / Twitter cards
 * and schema.org structured data (JSON-LD).
 */
import type { Metadata } from "next";
import { COLS, EMAIL, PRODUCTS, byId, colById, colourOf, img, inCol } from "./views";
import { keyToPath } from "./routes";
import type { Product } from "./types";

/** Public address of the site. Set NEXT_PUBLIC_SITE_URL in the hosting environment if it differs. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://driedflowersintl.com").replace(/\/+$/, "");
export const SITE_NAME = "Dried Flower International";
export const DEFAULT_IMAGE = "/img/blue-pine.webp";

export const abs = (path: string) => SITE_URL + path;

/** Trim to a search-snippet-friendly length on a word boundary. */
const clip = (s: string, n = 158) => {
  const t = s.replace(/\s+/g, " ").trim();
  if (t.length <= n) return t;
  const cut = t.slice(0, n - 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.\s]+$/, "") + "…";
};

type PageSeo = { title: string; description: string; image?: string; imageAlt?: string };

/* Collection titles target what buyers search for, e.g. "sola wood flowers" for shola. */
const COLLECTION_SEO: Record<string, PageSeo> = {
  "bouquet-decor": {
    title: "Dried Bouquets & Woven Lata, Kambu Balls",
    description:
      "Wholesale dried bouquet and décor pieces: woven lata, kambu, reed and palm balls, spirals and ready bouquets, handmade in Kolkata and exported worldwide.",
  },
  "curls-cones": {
    title: "Cane & Palm Curls, Springs and Cones",
    description:
      "Hand-curled dried springs, coils and cones in cane, palm, kambu and browny, natural or eco-dyed. Wholesale supply and export from Kolkata, India.",
  },
  exotics: {
    title: "Exotic Dried Pods, Spears & Seed Heads",
    description:
      "Lotus pods, palm spears, Blue Pine cones, seed heads and stems from India's forests and coasts. Exotic dried botanicals for florists and wholesalers worldwide.",
  },
  potpourri: {
    title: "Potpourri: Dried Slices, Petals & Pods",
    description:
      "Dried slices, petals, pods and small cones sized for potpourri bowls, sachets and fragrance blends. Bulk supply and export from Kolkata, India.",
  },
  shola: {
    title: "Shola (Sola Wood) Flowers & Balls",
    description:
      "Handmade shola (sola wood) flowers: roses, lotuses, dahlias and balls hand-carved from feather-light, biodegradable shola pith. Wholesale and export.",
  },
};

const STATIC_SEO: Record<string, PageSeo> = {
  home: {
    title: "Dried Flower International — Dried Flowers Exporter, India",
    description:
      "Kolkata producer and exporter of natural dried flowers, exotics, potpourri, shola (sola wood) flowers and handmade décor since 1997. Wholesale, shipped worldwide.",
  },
  collections: {
    title: `Dried Flowers Catalogue: ${PRODUCTS.length} Products`,
    description: `Browse ${PRODUCTS.length} natural dried flowers and handmade décor pieces in five collections: bouquet & décor, curls & cones, exotics, potpourri and shola flowers.`,
  },
  about: {
    title: "About Us — Dried Flowers Since 1997",
    description:
      "Founded in Kolkata in 1997 by Karan Goyal, we have grown from a small workshop into a 6,000 m² facility producing and exporting natural dried flowers.",
    image: "/img/studio/drying-yard.webp",
    imageAlt: "Dried flowers laid out in the drying yard",
  },
  process: {
    title: "Our Process: From Drying to Export",
    description:
      "Seven steps from field to freight: sourcing, drying, customisation, quality checks and fumigation, export packing, documentation, and air or sea shipping.",
    image: "/img/studio/dfi-export-carton.webp",
    imageAlt: "Dried flowers packed in export cartons",
  },
  pine: {
    title: "Pine Cones: Natural, Bleached & Flocked",
    description:
      "Blue Pine cones dried and graded by hand: natural, bleached or flocked in snow-white, sand and colours, supplied loose or on sticks in custom lengths and bunches.",
    image: "/img/studio/cone-flocked-white.webp",
    imageAlt: "Pine cone flocked snow-white",
  },
  bleaching: {
    title: "Bleached & Dyed Dried Flowers",
    description:
      "Bleaching and colouring services for dried flowers: soft neutral bleached tones or long-lasting colours from water-based, eco-friendly dyes, matched to your brand.",
    image: "/img/studio/stem-set-scarlet.webp",
    imageAlt: "Dried stem set dyed scarlet",
  },
  flocking: {
    title: "Flocked Dried Flowers & Pine Cones",
    description:
      "Electrostatic flocking gives dried pods, cones, stems and leaves a soft velvet finish in custom colours. See our flocked finishes and order to your palette.",
    image: "/img/studio/pods-flocked-magenta.webp",
    imageAlt: "Dried pods flocked magenta",
  },
  contact: {
    title: "Contact — Wholesale & Export Enquiries",
    description: `Send an enquiry for dried flowers, sizes, finishes, packing and pricing. Call +91 98310 19188, WhatsApp +91 93303 55214 or email ${EMAIL}.`,
  },
};

function productSeo(p: Product): PageSeo {
  const col = colById[p.cat];
  return {
    // keep "<name> — <collection> | Dried Flower International" within ~65 characters
    title: p.name.length + col.name.length + 3 <= 36 ? `${p.name} — ${col.name}` : p.name,
    description: clip(`${p.desc} Wholesale & export from Kolkata, India.`),
    image: img(p.imgs[0]),
    imageAlt: p.name,
  };
}

export function seoFor(key: string): PageSeo | null {
  if (STATIC_SEO[key]) return STATIC_SEO[key];
  if (key.startsWith("c-") && colById[key.slice(2)]) {
    const c = colById[key.slice(2)];
    return { ...COLLECTION_SEO[c.id], image: img(c.cover), imageAlt: c.name };
  }
  if (key.startsWith("p-") && byId[key.slice(2)]) return productSeo(byId[key.slice(2)]);
  return null;
}

/** Next.js metadata for a route key. */
export function metadataFor(key: string): Metadata {
  const seo = seoFor(key);
  if (!seo) return {};
  const path = keyToPath(key)!;
  const image = { url: seo.image || DEFAULT_IMAGE, alt: seo.imageAlt || SITE_NAME };
  return {
    title: key === "home" ? { absolute: seo.title } : seo.title,
    description: seo.description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_IN",
      url: path,
      title: seo.title,
      description: seo.description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title: seo.title, description: seo.description, images: [image] },
  };
}

/* ---------- structured data ---------- */

const ORG_ID = abs("/#organization");

export function organizationJsonLd() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": ORG_ID,
      name: SITE_NAME,
      url: abs("/"),
      logo: abs("/logo.png"),
      image: abs(DEFAULT_IMAGE),
      description: STATIC_SEO.home.description,
      email: EMAIL,
      telephone: "+91-98310-19188",
      foundingDate: "1997",
      founder: { "@type": "Person", name: "Karan Goyal" },
      address: {
        "@type": "PostalAddress",
        streetAddress: "226, Badu Road, Nirala Garden, Digberia, Madhyamgram",
        addressLocality: "Kolkata",
        addressRegion: "West Bengal",
        postalCode: "700128",
        addressCountry: "IN",
      },
      contactPoint: [
        { "@type": "ContactPoint", contactType: "sales", telephone: "+91-98310-19188", email: EMAIL },
        { "@type": "ContactPoint", contactType: "customer service", telephone: "+91-93303-55214" },
      ],
      sameAs: ["https://www.instagram.com/shapremexim"],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      url: abs("/"),
      publisher: { "@type": "Organization", "@id": ORG_ID, name: SITE_NAME, url: abs("/") },
    },
  ];
}

/** Breadcrumb trail matching the visible crumbs on each page. */
export function breadcrumbJsonLd(key: string) {
  const crumbs: [string, string][] = [["Home", "/"]];
  if (key === "collections") crumbs.push(["Collections", "/collections"]);
  else if (key.startsWith("c-") && colById[key.slice(2)]) {
    const c = colById[key.slice(2)];
    crumbs.push(["Collections", "/collections"], [c.name, keyToPath(key)!]);
  } else if (key.startsWith("p-") && byId[key.slice(2)]) {
    const p = byId[key.slice(2)], c = colById[p.cat];
    crumbs.push(["Collections", "/collections"], [c.name, keyToPath("c-" + c.id)!], [p.name, keyToPath("p-" + p.id)!]);
  } else {
    const names: Record<string, string> = {
      about: "About", process: "Our process", contact: "Contact",
      pine: "Pine cones", bleaching: "Bleaching & colouring", flocking: "Flocking",
    };
    if (!names[key]) return null;
    crumbs.push([names[key], keyToPath(key)!]);
  }
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
  };
}

/** Collection pages: the products they list, in order. */
export function collectionJsonLd(key: string) {
  const c = key.startsWith("c-") ? colById[key.slice(2)] : null;
  const list = c ? inCol(c.id) : key === "collections" ? PRODUCTS : null;
  if (!list) return null;
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: c ? c.name : "Collections",
    url: abs(keyToPath(key)!),
    isPartOf: { "@type": "WebSite", url: abs("/") },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: list.length,
      itemListElement: list.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(keyToPath("p-" + p.id)!), name: p.name })),
    },
  };
}

/** Product pages: what the item is and where it comes from (no price: supplied on enquiry). */
export function productPageJsonLd(key: string) {
  const p = key.startsWith("p-") ? byId[key.slice(2)] : null;
  if (!p) return null;
  const imgs = [...p.imgs, ...(p.extra || []).map((e) => e.f)].map((f) => abs(img(f)));
  return {
    "@context": "https://schema.org",
    "@type": "ItemPage",
    name: p.name,
    url: abs(keyToPath("p-" + p.id)!),
    description: p.desc,
    primaryImageOfPage: { "@type": "ImageObject", url: imgs[0] },
    image: imgs,
    about: {
      "@type": "Thing",
      name: p.name,
      description: [p.desc, colourOf(p)].filter(Boolean).join(" "),
    },
    publisher: { "@type": "Organization", "@id": ORG_ID, name: SITE_NAME, url: abs("/") },
    isPartOf: { "@type": "CollectionPage", name: colById[p.cat].name, url: abs(keyToPath("c-" + p.cat)!) },
  };
}

export const COLLECTION_IDS = COLS.map((c) => c.id);

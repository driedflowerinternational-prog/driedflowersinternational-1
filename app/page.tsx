"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import productData from "../src/data/products.json";
import imageData from "../src/data/images.json";

type Product = {
  id: string;
  name: string;
  cat: string;
  desc: string;
  feats: string[];
  uses: string[];
  spec: string;
  imgs: string[];
  extra?: { f: string; c: string }[];
  featured?: boolean;
  aliases?: string[];
};

type Collection = {
  id: string;
  name: string;
  cover: string;
  intro: string;
};

type EnquiryItem = {
  key: string;
  id: string;
  finish: string;
  colour: string;
  customColour: string;
  stick: string;
  length: string;
  bunch: string;
  qty: string;
  note: string;
};

type ContactDetails = {
  name: string;
  company: string;
  email: string;
  phone: string;
  country: string;
  type: string;
  message: string;
};

const PRODUCTS = productData as Product[];
const IMAGES = imageData as Record<string, string>;
const COLLECTIONS: Collection[] = [
  {
    id: "bouquet-decor",
    name: "Bouquet & Decor",
    cover: "lata-ball-natural",
    intro:
      "Woven balls, spirals and ready bouquets in lata, kambu, reed, palm and shola. The structural pieces that give an arrangement its rhythm.",
  },
  {
    id: "curls-cones",
    name: "Curls & Cones",
    cover: "curly-ting-ting-red",
    intro:
      "Hand-curled springs, coils and cones in cane, palm, kambu and browny. Line and movement, in natural tones or eco-dyed.",
  },
  {
    id: "exotics",
    name: "Exotics",
    cover: "lotus-pod",
    intro:
      "Pods, spears, seed heads and stems from India's forests and coasts. The statement pieces of a dried arrangement.",
  },
  {
    id: "potpourri",
    name: "Potpourri",
    cover: "amra-pod-2",
    intro:
      "Slices, petals, pods and small cones, sized for bowls, sachets and fragrance blends.",
  },
  {
    id: "shola",
    name: "Shola Flowers & Balls",
    cover: "shola-hard-rose",
    intro:
      "Roses, lotuses, dahlias and spheres hand-carved from shola pith, a feather-light, biodegradable wood that holds its shape for years.",
  },
];

const HERO_IMAGES = [
  "blue-pine",
  "lotus-pod",
  "shola-hard-rose",
  "curly-ting-ting-red",
  "palm-sun-spear",
  "lata-ball-natural",
  "cedar-rose",
];
const SIGNATURE_IDS = [
  "blue-pine",
  "browny-arrow",
  "palm-spear",
  "lotus-pod",
  "shola-protea",
  "golden-stick-roll",
  "jacaranda-petal",
  "curly-ting-ting-yellow",
  "cedar-rose",
  "lata-ball-stripe-natural",
];
const STEPS = [
  ["Procuring", "Fresh flowers and botanicals from trusted farms and suppliers, selected for size, shape and colour to international standards."],
  ["Drying & preservation", "Air drying, oven and dehydrator drying, and silica-gel preservation for the most delicate blooms."],
  ["Customisation", "Colours, shapes and finishes tailored to each client, with retail-ready packaging and branding."],
  ["Quality assurance", "Every piece inspected for damage, graded by size, shape and colour, and fumigated to phytosanitary standards."],
  ["Packaging", "Wrapped in soft tissue and packed in sturdy, moisture-resistant, eco-friendly cartons. Bespoke labelling on request."],
  ["Documentation", "Phytosanitary certificates, certificates of origin and commercial invoices prepared for smooth customs clearance."],
  ["Shipping", "Air freight for speed or sea freight for volume, with shipment updates until delivery."],
];
const FINISHES = [
  "Natural",
  "Bleached",
  "Flocked",
  "Dyed",
  "Frosted tips",
];
const STICKS = [
  "Loose, no stick",
  "Natural bamboo stick",
  "White-wrapped stick",
  "Stick coloured to match",
];
const LENGTHS = ["20 cm", "30 cm", "45 cm", "60 cm", "Custom length"];
const BUNCHES = ["Single stems", "Bunches of 6", "Bunches of 10"];
const EMAIL = "info@shapremexim.com";
const WHATSAPP = "https://wa.me/919330355214";
const EMPTY_CONTACT: ContactDetails = {
  name: "",
  company: "",
  email: "",
  phone: "",
  country: "",
  type: "Product enquiry",
  message: "",
};

function imageUrl(id: string) {
  return IMAGES[id] ?? "";
}

function collectionFor(id: string) {
  return COLLECTIONS.find((collection) => collection.id === id);
}

function productFor(id: string) {
  return PRODUCTS.find((product) => product.id === id || product.aliases?.includes(id));
}

function newEnquiryItem(id: string): EnquiryItem {
  return {
    key: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    id,
    finish: "Natural",
    colour: "",
    customColour: "",
    stick: "",
    length: "",
    bunch: "",
    qty: "",
    note: "",
  };
}

function itemSummary(item: EnquiryItem) {
  return [
    item.finish + (item.colour ? `: ${item.colour}` : ""),
    item.stick,
    item.length,
    item.bunch,
    item.qty ? `${item.qty} pcs` : "",
    item.note ? `Note: ${item.note}` : "",
  ]
    .filter(Boolean)
    .join(" · ");
}

function isPineProduct(product: Product) {
  return ["blue-pine", "pepe-cone", "pepe-cone-2", "pepe-cone-possy"].includes(product.id);
}

function toneFor(product: Product) {
  const text = `${product.name} ${product.desc} ${product.spec}`.toLowerCase();
  if (/\b(bleach|white|cream|ivory|pale|frosted)\b/.test(text)) return "light";
  if (/\b(red|scarlet|yellow|orange|pink|magenta|blue|green|dyed|flocked|gold)\b/.test(text)) {
    return "colour";
  }
  return "natural";
}

function ImagePlate({
  id,
  alt,
  className = "",
}: {
  id: string;
  alt: string;
  className?: string;
}) {
  const src = imageUrl(id);
  return (
    <div className={`plate ${className}`}>
      {src ? (
        <img src={src} alt={alt} loading="lazy" decoding="async" />
      ) : (
        <span className="ph">{alt}</span>
      )}
    </div>
  );
}

function ProductCard({
  product,
  onAdd,
}: {
  product: Product;
  onAdd: (id: string) => void;
}) {
  const collection = collectionFor(product.cat);
  return (
    <article className="card catalog-card">
      <a className="catalog-image" href={`#p-${product.id}`} aria-label={`View ${product.name}`}>
        <ImagePlate id={product.imgs[0]} alt={product.name} />
      </a>
      <div className="catalog-copy">
        <span className="eyebrow">{collection?.name ?? "Dried botanicals"}</span>
        <h3 className="display">
          <a href={`#p-${product.id}`}>{product.name}</a>
        </h3>
        {product.featured && <span className="featured-label">Signature piece</span>}
        <p>{product.desc}</p>
        <div className="catalog-actions">
          <a className="link" href={`#p-${product.id}`}>
            View details <span aria-hidden="true">→</span>
          </a>
          <button type="button" className="add-small" onClick={() => onAdd(product.id)} aria-label={`Add ${product.name} to enquiry list`}>
            + <span className="sr-only">Add to enquiry</span>
          </button>
        </div>
      </div>
    </article>
  );
}

export default function HomePage() {
  const [route, setRoute] = useState("home");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [catalogSearch, setCatalogSearch] = useState("");
  const [tone, setTone] = useState("all");
  const [sort, setSort] = useState("sig");
  const [enquiry, setEnquiry] = useState<EnquiryItem[]>([]);
  const [toast, setToast] = useState("");
  const [heroIndex, setHeroIndex] = useState(0);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [config, setConfig] = useState<Omit<EnquiryItem, "key" | "id">>(() => ({
    finish: "Natural",
    colour: "",
    customColour: "",
    stick: "",
    length: "",
    bunch: "",
    qty: "",
    note: "",
  }));
  const [contact, setContact] = useState<ContactDetails>(EMPTY_CONTACT);
  const [readyMessage, setReadyMessage] = useState("");

  useEffect(() => {
    const readRoute = () => {
      const current = decodeURIComponent(window.location.hash.slice(1) || "home");
      setRoute(current);
      setMobileMenuOpen(false);
      setGalleryIndex(0);
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    readRoute();
    window.addEventListener("hashchange", readRoute);
    try {
      const savedTheme = localStorage.getItem("dfi-theme");
      if (savedTheme === "light" || savedTheme === "dark") setTheme(savedTheme);
      const savedEnquiry = JSON.parse(localStorage.getItem("dfi-enquiry") || "[]");
      if (Array.isArray(savedEnquiry)) {
        setEnquiry(
          savedEnquiry.filter(
            (item): item is EnquiryItem =>
              Boolean(item && typeof item.key === "string" && productFor(item.id)),
          ),
        );
      }
    } catch (error) {
      console.error("Could not restore saved storefront preferences.", error);
    }
    return () => window.removeEventListener("hashchange", readRoute);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("dfi-theme", theme);
    } catch (error) {
      console.error("Could not save the selected theme.", error);
    }
  }, [theme]);

  useEffect(() => {
    document.body.classList.toggle("menu-open", mobileMenuOpen);
    return () => document.body.classList.remove("menu-open");
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (route !== "home" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setHeroIndex((index) => (index + 1) % HERO_IMAGES.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [route]);

  useEffect(() => {
    try {
      localStorage.setItem("dfi-enquiry", JSON.stringify(enquiry));
    } catch (error) {
      console.error("Could not save the enquiry list.", error);
    }
  }, [enquiry]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!searchOpen && !drawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSearchOpen(false);
        setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchOpen, drawerOpen]);

  const routeProduct = route.startsWith("p-") ? productFor(route.slice(2)) : undefined;
  const routeCollection = route.startsWith("c-") ? collectionFor(route.slice(2)) : undefined;
  const productGallery = routeProduct
    ? [...new Set([...routeProduct.imgs, ...(routeProduct.extra ?? []).map((image) => image.f)])]
    : [];

  useEffect(() => {
    setGalleryIndex(0);
    setLightboxIndex(null);
    setConfig({
      finish: "Natural",
      colour: "",
      customColour: "",
      stick: "",
      length: "",
      bunch: "",
      qty: "",
      note: "",
    });
  }, [routeProduct?.id]);

  useEffect(() => {
    if (lightboxIndex === null || productGallery.length < 2) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightboxIndex(null);
      if (event.key === "ArrowRight") setLightboxIndex((index) => index === null ? 0 : (index + 1) % productGallery.length);
      if (event.key === "ArrowLeft") setLightboxIndex((index) => index === null ? productGallery.length - 1 : (index - 1 + productGallery.length) % productGallery.length);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, productGallery.length]);

  const filteredProducts = useMemo(() => {
    const source = routeCollection
      ? PRODUCTS.filter((product) => product.cat === routeCollection.id)
      : PRODUCTS;
    const query = catalogSearch.trim().toLowerCase();
    let result = source.filter((product) => {
      const matchesTone = tone === "all" || toneFor(product) === tone;
      const matchesQuery =
        !query ||
        `${product.name} ${product.desc} ${product.spec}`.toLowerCase().includes(query);
      return matchesTone && matchesQuery;
    });
    if (sort === "az" || sort === "za") {
      result = [...result].sort((a, b) => a.name.localeCompare(b.name));
      if (sort === "za") result.reverse();
    } else {
      result = [...result].sort(
        (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)),
      );
    }
    return { source, result };
  }, [routeCollection, catalogSearch, tone, sort]);

  const searchResults = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return [];
    return PRODUCTS.filter((product) =>
      `${product.name} ${product.desc} ${product.spec}`.toLowerCase().includes(query),
    ).slice(0, 8);
  }, [search]);

  const addItem = (id: string, values?: Partial<Omit<EnquiryItem, "key" | "id">>) => {
    const item = { ...newEnquiryItem(id), ...values };
    setEnquiry((current) => [...current, item]);
    const product = productFor(id);
    setToast(`${product?.name ?? "Item"} added to your enquiry list`);
  };

  const removeItem = (key: string) => {
    setEnquiry((current) => current.filter((item) => item.key !== key));
    setToast("Item removed from your enquiry list");
  };

  const saveConfiguration = () => {
    if (!routeProduct) return;
    addItem(routeProduct.id, config);
  };

  const formatEnquiry = (details: ContactDetails) => {
    const pieces = enquiry
      .map((item) => {
        const product = productFor(item.id);
        const collection = product && collectionFor(product.cat);
        return `• ${product?.name ?? item.id}${collection ? ` (${collection.name})` : ""} — ${itemSummary(item)}`;
      })
      .join("\n");
    return [
      "Enquiry — Dried Flower International",
      `Name: ${details.name}`,
      details.company && `Company: ${details.company}`,
      `Email: ${details.email}`,
      details.phone && `Phone: ${details.phone}`,
      details.country && `Country: ${details.country}`,
      `Type: ${details.type}`,
      enquiry.length && `Pieces of interest:\n${pieces}`,
      `Message: ${details.message}`,
    ]
      .filter(Boolean)
      .join("\n");
  };

  const submitContact = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setReadyMessage(formatEnquiry(contact));
  };

  const sendMail = () => {
    const subject = encodeURIComponent("Enquiry — Dried Flower International");
    const body = encodeURIComponent(readyMessage);
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
  };

  const copyText = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setToast("Copied to clipboard");
    } catch (error) {
      console.error("Could not copy to clipboard.", error);
      setToast("Clipboard access is unavailable in this browser");
    }
  };

  const renderCatalog = () => {
    const countLabel = routeCollection ? `${routeCollection.name} · ${filteredProducts.source.length} pieces` : `All collections · ${PRODUCTS.length} pieces`;
    return (
      <>
        <section className="phead">
          <div className="wrap">
            <div className="crumbs">
              <a href="#home">Home</a><i>/</i>
              {routeCollection ? <><a href="#collections">Collections</a><i>/</i><span>{routeCollection.name}</span></> : <span>Collections</span>}
            </div>
            <div className="row">
              <div className="t">
                <span className="eyebrow">{countLabel}</span>
                <h1 className="display h1" style={{ marginTop: 18 }}>
                  {routeCollection ? routeCollection.name : <>The <em>catalogue</em></>}
                </h1>
              </div>
              <p className="d">
                {routeCollection?.intro ??
                  "Natural dried flowers and handmade décor in five collections. Filter by finish, search by name, and add pieces to your enquiry list as you go."}
              </p>
            </div>
          </div>
        </section>
        <div className="tools-bar">
          <div className="wrap catalog-tools">
            <div className="tabs collection-tabs" aria-label="Collections">
              <a className={!routeCollection ? "on" : ""} href="#collections">All <span>{PRODUCTS.length}</span></a>
              {COLLECTIONS.map((collection) => (
                <a className={routeCollection?.id === collection.id ? "on" : ""} href={`#c-${collection.id}`} key={collection.id}>
                  {collection.name}<span>{PRODUCTS.filter((product) => product.cat === collection.id).length}</span>
                </a>
              ))}
            </div>
            <div className="catalog-controls">
              <div className="tabs tone-tabs" aria-label="Filter by finish">
                {[["all", "All"], ["natural", "Natural"], ["light", "White & bleached"], ["colour", "Coloured & gilded"]].map(([value, label]) => (
                  <button type="button" className={tone === value ? "on" : ""} onClick={() => setTone(value)} key={value}>{label}</button>
                ))}
              </div>
              <label className="srch catalog-search">
                <span aria-hidden="true">⌕</span>
                <input type="search" placeholder="Search pieces" aria-label="Search pieces" value={catalogSearch} onChange={(event) => setCatalogSearch(event.target.value)} />
              </label>
              <select className="sortsel" aria-label="Sort pieces" value={sort} onChange={(event) => setSort(event.target.value)}>
                <option value="sig">Signature first</option>
                <option value="az">Name A–Z</option>
                <option value="za">Name Z–A</option>
              </select>
            </div>
          </div>
        </div>
        <section className="wrap catalog-section">
          <p className="catalog-count">Showing {filteredProducts.result.length} of {filteredProducts.source.length} pieces</p>
          {filteredProducts.result.length ? (
            <div className="catalog-grid">
              {filteredProducts.result.map((product) => <ProductCard key={product.id} product={product} onAdd={addItem} />)}
            </div>
          ) : (
            <div className="empty">No pieces match “{catalogSearch}”. Try another name or clear the filter.</div>
          )}
        </section>
      </>
    );
  };

  const renderProduct = (product: Product) => {
    const collection = collectionFor(product.cat);
    const gallery = [...new Set([...product.imgs, ...(product.extra ?? []).map((image) => image.f)])];
    const activeImage = gallery[galleryIndex] ?? gallery[0];
    const isPine = isPineProduct(product);
    return (
      <section className="wrap product-page">
        <div className="crumbs">
          <a href="#home">Home</a><i>/</i><a href="#collections">Collections</a><i>/</i>
          <a href={`#c-${product.cat}`}>{collection?.name}</a><i>/</i><span>{product.name}</span>
        </div>
        <div className="pd">
          <div className="gal">
            <button type="button" className="product-main-image" aria-label={`Enlarge ${product.name} photo`} onClick={() => setLightboxIndex(galleryIndex)}><ImagePlate id={activeImage} alt={product.name} /></button>
            {gallery.length > 1 && (
              <div className="th product-thumbnails" aria-label="Product photos">
                {gallery.map((image, index) => (
                  <button type="button" className={galleryIndex === index ? "on" : ""} aria-label={`View photo ${index + 1}`} onClick={() => setGalleryIndex(index)} key={image}>
                    <ImagePlate id={image} alt={`${product.name} view ${index + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="info">
            <span className="eyebrow">{product.featured ? "Signature product · " : ""}{collection?.name}</span>
            <h1 className="display h1">{product.name}</h1>
            <p className="desc">{product.desc}</p>
            <div className="cfg">
              <h4>Customise this piece</h4>
              <fieldset className="grp">
                <legend>Finish</legend>
                <div className="opts">
                  {FINISHES.map((finish) => <button type="button" className={`pill ${config.finish === finish ? "selected" : ""}`} aria-pressed={config.finish === finish} onClick={() => setConfig((current) => ({ ...current, finish }))} key={finish}>{finish}</button>)}
                </div>
              </fieldset>
              {["Flocked", "Dyed", "Frosted tips"].includes(config.finish) && (
                <fieldset className="grp">
                  <legend>Colour</legend>
                  <div className="opts">
                    {["Snow-white", "Sand", "Scarlet", "Magenta", "Royal blue", "Emerald", "Custom"].map((colour) => (
                      <button type="button" className={`pill ${config.colour === colour ? "selected" : ""}`} aria-pressed={config.colour === colour} onClick={() => setConfig((current) => ({ ...current, colour }))} key={colour}>{colour}</button>
                    ))}
                  </div>
                  {config.colour === "Custom" && <input className="cfg-text" placeholder="Describe the colour or give a Pantone reference" value={config.customColour} onChange={(event) => setConfig((current) => ({ ...current, customColour: event.target.value }))} />}
                </fieldset>
              )}
              {isPine && (
                <>
                  <fieldset className="grp">
                    <legend>Stick</legend>
                    <div className="opts">
                      {STICKS.map((stick) => <button type="button" className={`pill ${config.stick === stick ? "selected" : ""}`} aria-pressed={config.stick === stick} onClick={() => setConfig((current) => ({ ...current, stick }))} key={stick}>{stick}</button>)}
                    </div>
                  </fieldset>
                  {config.stick && config.stick !== STICKS[0] && (
                    <div className="config-pair">
                      <fieldset className="grp">
                        <legend>Stick length</legend>
                        <select value={config.length} onChange={(event) => setConfig((current) => ({ ...current, length: event.target.value }))}>
                          <option value="">Choose length</option>{LENGTHS.map((length) => <option key={length}>{length}</option>)}
                        </select>
                      </fieldset>
                      <fieldset className="grp">
                        <legend>Packed as</legend>
                        <select value={config.bunch} onChange={(event) => setConfig((current) => ({ ...current, bunch: event.target.value }))}>
                          <option value="">Choose pack</option>{BUNCHES.map((bunch) => <option key={bunch}>{bunch}</option>)}
                        </select>
                      </fieldset>
                    </div>
                  )}
                </>
              )}
              <div className="config-pair">
                <label className="grp">Quantity (pieces)<input type="number" min="1" inputMode="numeric" placeholder="e.g. 5,000" value={config.qty} onChange={(event) => setConfig((current) => ({ ...current, qty: event.target.value }))} /></label>
                <label className="grp">Notes<input placeholder="Anything else we should know?" value={config.note} onChange={(event) => setConfig((current) => ({ ...current, note: event.target.value }))} /></label>
              </div>
              <button type="button" className="btn solid config-add" onClick={saveConfiguration}>Add to enquiry list <span aria-hidden="true">→</span></button>
            </div>
            <dl className="spec">
              <div><dt>Collection</dt><dd><a href={`#c-${product.cat}`}>{collection?.name}</a></dd></div>
              <div><dt>Colour / finish</dt><dd>{product.spec || "Natural · custom dyeing on request"}</dd></div>
              <div><dt>Supply</dt><dd>Wholesale & export. Sizes, packing and minimum order on request.</dd></div>
            </dl>
            <p className="product-contact">Need a specific size or finish? <a href="#contact">Tell us what you have in mind.</a></p>
          </div>
        </div>
        <section className="product-details sec tight">
          <div>
            <span className="eyebrow">Details</span>
            <h2 className="display h2">Made for <em>arranging.</em></h2>
          </div>
          <div className="detail-lists">
            <div><h3>Features</h3><ul>{product.feats.map((feature) => <li key={feature}>{feature}</li>)}</ul></div>
            <div><h3>Uses</h3><ul>{product.uses.map((use) => <li key={use}>{use}</li>)}</ul></div>
          </div>
        </section>
      </section>
    );
  };

  const renderHome = () => {
    const heroProduct = productFor(HERO_IMAGES[heroIndex]) ?? PRODUCTS[0];
    return (
      <>
        <section className="hero">
          <div className="wrap grid">
            <div className="copy">
              <span className="eyebrow">Natural dried flowers · Kolkata, India</span>
              <h1 className="display h1"><span>Nature is</span><span className="l2"><em>forever.</em></span></h1>
              <p className="lead">Dried botanicals, exotics, potpourri and hand-carved shola flowers, made in Kolkata since 1997 and shipped to florists, designers and wholesalers worldwide.</p>
              <div className="ctas"><a className="btn solid" href="#collections">Explore the collections <span className="arr">→</span></a><a className="link" href="#contact">Request a quote</a></div>
            </div>
            <div className="stage">
              <a href={`#p-${heroProduct.id}`} className="hero-photo">
                <ImagePlate id={HERO_IMAGES[heroIndex]} alt={heroProduct.name} />
              </a>
              <div className="tick">{HERO_IMAGES.map((image, index) => <button type="button" aria-label={`Show ${productFor(image)?.name ?? image}`} className={index === heroIndex ? "on" : ""} onClick={() => setHeroIndex(index)} key={image} />)}</div>
              <div className="cap"><b>{heroProduct.name}</b><span>{collectionFor(heroProduct.cat)?.name}</span></div>
            </div>
          </div>
        </section>
        <div className="marquee"><div>{["Blue Pine", "Lotus Pod", "Shola Rose", "Curly Ting Ting", "Palm Sun Spear", "Cedar Rose", "Jacaranda Petal", "Lata Ball", "Golden Mushroom", "Browny Arrow"].map((name) => <span key={name}>{name}<i>✳</i></span>)}</div></div>
        <section className="sec">
          <div className="wrap feat">
            <div className="vis"><a href="#p-blue-pine" className="feature-plate"><ImagePlate id="blue-pine" alt="Blue Pine" /></a></div>
            <div className="txt">
              <span className="eyebrow">Signature product</span>
              <h2 className="display h2">Blue <em>Pine.</em></h2>
              <p className="prose">Whole pine cones, dried in our open-air beds and graded by hand. Our most requested piece, supplied loose or on sticks, and finished naturally, bleached or flocked in the colour of your choice.</p>
              <a className="btn solid" href="#p-blue-pine">Discover Blue Pine <span className="arr">→</span></a>
              <p className="eyebrow finish-caption">Choose a finish</p>
              <div className="swrow">{["Natural", "Bleached", "Snow-white flock", "Sand flock"].map((finish) => <a href="#p-blue-pine" key={finish}>{finish}</a>)}</div>
            </div>
          </div>
        </section>
        <section className="sec home-collections">
          <div className="wrap">
            <div className="head">
              <div className="t"><span className="eyebrow">Five collections · 172 pieces</span><h2 className="display h2">Find your <em>material.</em></h2></div>
              <p className="d">Natural materials and handmade forms, ready to bring a little of the outdoors in.</p>
            </div>
            <div className="collection-grid">
              {COLLECTIONS.map((collection) => {
                const count = PRODUCTS.filter((product) => product.cat === collection.id).length;
                return <a className="collection-card" href={`#c-${collection.id}`} key={collection.id}>
                  <ImagePlate id={collection.cover} alt={collection.name} />
                  <span className="collection-number">{String(count).padStart(2, "0")} pieces</span>
                  <span className="collection-title">{collection.name}<i aria-hidden="true">↗</i></span>
                  <span className="collection-intro">{collection.intro}</span>
                </a>;
              })}
            </div>
          </div>
        </section>
        <section className="sec signature-section">
          <div className="wrap">
            <div className="head">
              <div className="t"><span className="eyebrow">A few favourites</span><h2 className="display h2">Pieces with <em>presence.</em></h2></div>
              <a className="link" href="#collections">View all 172 pieces <span aria-hidden="true">→</span></a>
            </div>
            <div className="signature-grid">{SIGNATURE_IDS.map((id) => {
              const product = productFor(id);
              return product ? <ProductCard key={id} product={product} onAdd={addItem} /> : null;
            })}</div>
          </div>
        </section>
        <section className="sec process-teaser">
          <div className="wrap split">
            <div className="txt"><span className="eyebrow">Made in Kolkata · Since 1997</span><h2 className="display h2">Care in every <em>stage.</em></h2></div>
            <div className="txt"><p className="prose">From careful sourcing and drying to quality checks and export-ready packing, every piece is handled by people who know the material.</p><a className="link" href="#process">See how we work <span aria-hidden="true">→</span></a></div>
          </div>
        </section>
      </>
    );
  };

  const renderAbout = () => (
    <>
      <PageHeading eyebrow="About us" title={<>Rooted in <em>Kolkata</em>, grown for the world.</>} description="A producer and exporter of natural dried flowers that has spent more than two decades growing into home decoration." />
      <section className="sec tight"><div className="wrap split"><div className="img"><ImagePlate id="studio/drying-yard" alt="Our drying yard" /></div><div className="txt"><p className="pull">Our journey began in 1997, in a tiny office-cum-workshop in Kolkata, West Bengal.</p><div className="prose"><p>From that small space we have grown into a production facility of more than 6,000 square metres. In just over two decades we have become a producer and exporter of natural dried flowers, and diversified into home decoration.</p><p>“Nature is forever” is how we think about our products: natural, eco-friendly and handcrafted for the home. Our raw materials are mostly sourced sustainably from local natural resources, and the diverse crafts of our region give us an edge few can match.</p><p>Buying handmade supports independent designers and artisans. We believe innovation across the value chain is the key to lasting success, and that commitment, integrity and perseverance are what give our craftsmanship its range.</p></div></div></div></section>
      <Band title={<>Nature is <em>forever.</em></>} description="Thoughtfully sourced, carefully made, and ready to travel." />
    </>
  );

  const renderProcess = () => (
    <>
      <PageHeading eyebrow="Our process" title={<>Quality, customisation, <em>reliability.</em></>} description="Exporting dried flowers well means getting seven things right, in order. This is how every shipment leaves our facility." />
      <section className="wrap process-list">{STEPS.map(([title, description], index) => <article key={title}><span className="process-number">{String(index + 1).padStart(2, "0")}</span><h2 className="display">{title}</h2><p>{description}</p></article>)}</section>
    </>
  );

  const renderPine = () => (
    <>
      <PageHeading eyebrow="Customisation" title={<>Pine, <em>your way.</em></>} description="Blue Pine is the piece we are asked for most. Choose the finish, the colour and how the cones are mounted, and we produce them to order." />
      <section className="sec tight"><div className="wrap"><div className="head"><div className="t"><span className="eyebrow">01 · Finish</span><h2 className="display h2">Four ways to <em>finish</em> a cone.</h2></div><p className="d">Choose a finish to see the Blue Pine product and add your custom requirements to your enquiry.</p></div><div className="finish-grid">{[["studio/pepe-cone-posy-natural", "Natural", "Dried whole and left as nature made it."], ["studio/bleached-cones-packed", "Bleached", "Lifted to a pale, even cream."], ["studio/cone-flocked-white", "Flocked snow-white", "A soft velvet pile, like fresh snow."], ["studio/cone-ball-flocked-sand", "Flocked colours", "Sand, scarlet, magenta, royal blue, emerald."]].map(([image, title, description]) => <a className="finish-card" href="#p-blue-pine" key={title}><ImagePlate id={image} alt={title} /><b>{title}</b><span>{description}</span></a>)}</div></div></section>
      <section className="sec"><div className="wrap split"><div className="txt"><span className="eyebrow">To order</span><h2 className="display h2">Made to your <em>specification.</em></h2></div><div className="txt prose"><p>Specify the finish, colour, stick type, length, bunch size and quantity on the Blue Pine product page. We will confirm availability, packing and pricing for your order.</p><a className="btn solid" href="#p-blue-pine">Configure Blue Pine <span aria-hidden="true">→</span></a></div></div></section>
    </>
  );

  const renderBleaching = () => (
    <>
      <PageHeading eyebrow="Customisation" title={<>Bleaching &amp; <em>colouring.</em></>} description="Two ways to take a natural botanical somewhere new: lift its colour to a soft neutral, or give it a lasting hue of your choosing." />
      <section className="sec tight"><div className="wrap"><div className="head"><div className="t"><span className="eyebrow">The palette</span><h2 className="display h2">One stem set, <em>six</em> finishes.</h2></div><p className="d">The same set of stems in our standard bleached and dyed shades. Custom colours are matched on request.</p></div><div className="palette-grid">{[["stem-set-white", "Bleached white"], ["stem-set-grey", "Dove grey"], ["stem-set-lilac", "Lilac"], ["stem-set-blush", "Blush pink"], ["stem-set-peach", "Peach"], ["stem-set-scarlet", "Scarlet"]].map(([id, name]) => <div className="palette-swatch" key={id}><ImagePlate id={`studio/${id}`} alt={`Stem set, ${name}`} /><span>{name}</span></div>)}</div></div></section>
      <section className="sec"><div className="wrap split"><div className="txt"><span className="eyebrow">Bleaching</span><h2 className="display h2">A soft, <em>neutral</em> palette.</h2></div><div className="txt prose"><p>Bleaching removes natural pigment from dried flowers, leaving pale, understated tones that sit easily in minimalist, modern, rustic or vintage arrangements.</p><p>For a custom colour or finish, include the product, shade reference and required quantity in your enquiry.</p><a className="btn solid" href="#contact">Ask about custom colours <span aria-hidden="true">→</span></a></div></div></section>
    </>
  );

  const renderFlocking = () => (
    <>
      <PageHeading eyebrow="Customisation" title={<>A <em>velvet</em> finish.</>} description="Flocking gives dried flowers and products a soft, velvety texture by applying fine fibres to the surface." />
      <section className="sec tight"><div className="wrap split"><div className="img"><ImagePlate id="studio/pods-flocked-magenta" alt="Flocked pods, magenta" /></div><div className="txt"><span className="eyebrow">How it’s done</span><h2 className="display h2">Four careful <em>stages.</em></h2><ol className="flock-list"><li><b>Surface preparation</b><span>Each piece is cleaned and prepared to take the adhesive evenly.</span></li><li><b>Adhesive</b><span>A fine adhesive layer is applied to the surface.</span></li><li><b>Fibre application</b><span>Fibres are sprayed on or applied electrostatically for an even pile.</span></li><li><b>Finishing inspection</b><span>Every piece is checked for coverage and texture.</span></li></ol></div></div></section>
      <section className="sec"><div className="wrap"><div className="head"><div className="t"><span className="eyebrow">Made to order</span><h2 className="display h2">Your colour, <em>your product.</em></h2></div><p className="d">Ask about flocking for your chosen botanicals and preferred colours.</p></div><a className="btn solid" href="#contact">Enquire about flocking <span aria-hidden="true">→</span></a></div></section>
    </>
  );

  const renderContact = () => (
    <>
      <PageHeading eyebrow="Contact" title={<>Let’s make something <em>lasting.</em></>} description="Tell us what you need: pieces, quantities, colours, destination. We’ll come back with sizes, packing and pricing." />
      <section className="wrap contact-layout">
        <dl className="contact-details">
          <div><dt>Karan Goyal</dt><dd><button type="button" onClick={() => void copyText("+91 98310 19188")}>+91 98310 19188 · Copy</button></dd></div>
          <div><dt>Rajveer Goyal</dt><dd><button type="button" onClick={() => void copyText("+91 93303 55214")}>+91 93303 55214 · Copy</button></dd></div>
          <div><dt>WhatsApp</dt><dd><a href={`${WHATSAPP}?text=Hello%20Dried%20Flower%20International%2C%20I%27d%20like%20to%20enquire%20about%20your%20products.`} target="_blank" rel="noreferrer">+91 93303 55214 ↗</a></dd></div>
          <div><dt>Email</dt><dd><a href={`mailto:${EMAIL}`}>{EMAIL}</a></dd></div>
          <div><dt>Visit</dt><dd>226, Badu Road, Nirala Garden, Digberia, Madhyamgram<small>Kolkata 700128, West Bengal, India</small></dd></div>
          <div><dt>Follow</dt><dd><a href="https://www.instagram.com/shapremexim" target="_blank" rel="noreferrer">Instagram ↗</a></dd></div>
        </dl>
        <div className="contact-form-wrap">
          {readyMessage ? (
            <div className="done">
              <span className="eyebrow">Your enquiry is ready</span>
              <h2 className="display">Thank you, {contact.name.split(" ")[0]}.</h2>
              <p className="prose">Copy the enquiry below and email it to <b>{EMAIL}</b>, or send it on WhatsApp.</p>
              <pre>{readyMessage}</pre>
              <div className="copyable"><button type="button" className="btn solid" onClick={() => void copyText(readyMessage)}>Copy enquiry</button><button type="button" className="btn" onClick={sendMail}>Email enquiry</button><button type="button" className="link" onClick={() => setReadyMessage("")}>Edit details</button></div>
            </div>
          ) : (
            <form className="contact-form" onSubmit={submitContact}>
              <span className="eyebrow">Send an enquiry</span>
              <div className="form-grid">
                <label>Name <input required value={contact.name} onChange={(event) => setContact({ ...contact, name: event.target.value })} /></label>
                <label>Company <input value={contact.company} onChange={(event) => setContact({ ...contact, company: event.target.value })} /></label>
                <label>Email <input type="email" required value={contact.email} onChange={(event) => setContact({ ...contact, email: event.target.value })} /></label>
                <label>Phone <input type="tel" value={contact.phone} onChange={(event) => setContact({ ...contact, phone: event.target.value })} /></label>
                <label>Country <input value={contact.country} onChange={(event) => setContact({ ...contact, country: event.target.value })} /></label>
                <label>Enquiry type <select value={contact.type} onChange={(event) => setContact({ ...contact, type: event.target.value })}><option>Product enquiry</option><option>Wholesale / export</option><option>Customisation</option><option>Other</option></select></label>
                <label className="full">Message <textarea required rows={5} value={contact.message} onChange={(event) => setContact({ ...contact, message: event.target.value })} /></label>
              </div>
              <button type="submit" className="btn solid">Prepare enquiry <span aria-hidden="true">→</span></button>
            </form>
          )}
        </div>
      </section>
    </>
  );

  let pageTitle = "Dried Flower International";
  let pageContent;
  if (route === "home") pageContent = renderHome();
  else if (route === "collections" || routeCollection) {
    pageContent = renderCatalog();
    pageTitle = `${routeCollection?.name ?? "Collections"} — ${pageTitle}`;
  } else if (routeProduct) {
    pageContent = renderProduct(routeProduct);
    pageTitle = `${routeProduct.name} — ${pageTitle}`;
  } else if (route === "about") {
    pageContent = renderAbout();
    pageTitle = `About — ${pageTitle}`;
  } else if (route === "process") {
    pageContent = renderProcess();
    pageTitle = `Our Process — ${pageTitle}`;
  } else if (route === "pine") {
    pageContent = renderPine();
    pageTitle = `Pine Cones — ${pageTitle}`;
  } else if (route === "bleaching") {
    pageContent = renderBleaching();
    pageTitle = `Bleaching & Colouring — ${pageTitle}`;
  } else if (route === "flocking") {
    pageContent = renderFlocking();
    pageTitle = `Flocking — ${pageTitle}`;
  } else if (route === "contact") {
    pageContent = renderContact();
    pageTitle = `Contact — ${pageTitle}`;
  } else {
    pageContent = <PageHeading eyebrow="Not found" title={<>This page has <em>wilted.</em></>} description="The link may have changed. Browse the collections to find what you’re looking for." />;
    pageTitle = `Not found — ${pageTitle}`;
  }

  useEffect(() => {
    document.title = pageTitle;
  }, [pageTitle]);

  return (
    <>
      <header className="hdr">
        <div className="wrap">
          <a className="brand" href="#home" aria-label="Dried Flower International — home">
            <img src="/logo.png" alt="" />
            <span className="wm"><b>Dried Flower</b><i>International</i></span>
          </a>
          <nav className="nav" aria-label="Main">
            <a className="sig" href="#p-blue-pine">Blue Pine</a>
            <a href="#collections">Collections</a>
            <a href="#process">Our Process</a>
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
          </nav>
          <div className="tools">
            <button type="button" className="srchbtn" aria-label="Search products" onClick={() => setSearchOpen(true)}>⌕</button>
            <button type="button" className="mode" aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "☼" : "☾"}</button>
            <button type="button" className="bag" aria-label={`Open enquiry list, ${enquiry.length} items`} onClick={() => setDrawerOpen(true)}><span className="lbl">Enquiry</span><span className="n">{enquiry.length}</span></button>
            <button type="button" className={`burger ${mobileMenuOpen ? "on" : ""}`} aria-expanded={mobileMenuOpen} aria-label={mobileMenuOpen ? "Close menu" : "Menu"} onClick={() => setMobileMenuOpen((open) => !open)}><span /><span /></button>
          </div>
        </div>
      </header>
      <nav className={`mnav ${mobileMenuOpen ? "on" : ""}`} aria-label="Mobile">
        <a href="#collections" onClick={() => setMobileMenuOpen(false)}>All collections</a>
        {COLLECTIONS.map((collection) => <a href={`#c-${collection.id}`} onClick={() => setMobileMenuOpen(false)} key={collection.id}>{collection.name}</a>)}
        <a href="#pine" onClick={() => setMobileMenuOpen(false)}>Pine cones</a>
        <a href="#bleaching" onClick={() => setMobileMenuOpen(false)}>Bleaching & colouring</a>
        <a href="#flocking" onClick={() => setMobileMenuOpen(false)}>Flocking</a>
        <a href="#process" onClick={() => setMobileMenuOpen(false)}>Our Process</a>
        <a href="#about" onClick={() => setMobileMenuOpen(false)}>About</a>
        <a href="#contact" onClick={() => setMobileMenuOpen(false)}>Contact</a>
      </nav>

      <main id="app"><div className="view">{pageContent}</div></main>

      <footer className="ftr">
        <div className="wrap">
          <div className="big">Nature is <em>forever.</em></div>
          <div className="footer-columns">
            <div className="footer-brand"><img src="/logo.png" alt="Dried Flower International" /><p className="prose">Natural dried flowers, botanicals and handmade décor from Kolkata, India.</p></div>
            <div><h5>Collections</h5><ul>{COLLECTIONS.map((collection) => <li key={collection.id}><a href={`#c-${collection.id}`}>{collection.name}</a></li>)}</ul></div>
            <div><h5>Company</h5><ul><li><a href="#about">About us</a></li><li><a href="#process">Our process</a></li><li><a href="#pine">Pine cones</a></li><li><a href="#bleaching">Bleaching & colouring</a></li><li><a href="#flocking">Flocking</a></li><li><a href="#contact">Contact</a></li></ul></div>
            <div><h5>Get in touch</h5><ul><li><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li><li><a href={`${WHATSAPP}?text=Hello%20Dried%20Flower%20International`} target="_blank" rel="noreferrer">WhatsApp ↗</a></li><li>+91 98310 19188</li><li>+91 93303 55214</li><li>Madhyamgram, Kolkata 700128</li><li><a href="https://www.instagram.com/shapremexim" target="_blank" rel="noreferrer">Instagram ↗</a></li></ul></div>
          </div>
          <div className="base"><span>© {new Date().getFullYear()} Dried Flower International</span><span>Made in Kolkata, India</span></div>
        </div>
      </footer>
      <a className="wa" href={`${WHATSAPP}?text=Hello%20Dried%20Flower%20International%2C%20I%27d%20like%20to%20enquire%20about%20your%20products.`} target="_blank" rel="noreferrer" aria-label="Chat with us on WhatsApp, +91 93303 55214">WhatsApp <span aria-hidden="true">↗</span></a>

      <div className={`drawer-backdrop ${drawerOpen ? "on" : ""}`} onClick={() => setDrawerOpen(false)} />
      <aside className={`drawer ${drawerOpen ? "on" : ""}`} aria-label="Enquiry list" aria-hidden={!drawerOpen}>
        <div className="dh"><h2 className="display">Enquiry list <span>{enquiry.length}</span></h2><button type="button" className="drawer-close" aria-label="Close enquiry list" onClick={() => setDrawerOpen(false)}>×</button></div>
        <div className="items">
          {enquiry.length ? enquiry.map((item) => {
            const product = productFor(item.id);
            if (!product) return null;
            return <div className="it" key={item.key}><a href={`#p-${product.id}`} onClick={() => setDrawerOpen(false)}><ImagePlate id={product.imgs[0]} alt={product.name} /></a><div><h3><a href={`#p-${product.id}`} onClick={() => setDrawerOpen(false)}>{product.name}</a></h3><small>{itemSummary(item)}</small><button type="button" className="remove-item" onClick={() => removeItem(item.key)}>Remove</button></div></div>;
          }) : <p className="note">Your list is empty. Tap + on any piece to add it.</p>}
        </div>
        <div className="drawer-foot"><p>Send your selected pieces with the enquiry form and we’ll follow up with sizes, packing and pricing.</p><a className="btn solid" href="#contact" onClick={() => setDrawerOpen(false)}>Continue to enquiry <span aria-hidden="true">→</span></a></div>
      </aside>

      {searchOpen && <div className="search-overlay" role="dialog" aria-modal="true" aria-label="Search the catalogue" onClick={(event) => { if (event.target === event.currentTarget) setSearchOpen(false); }}>
        <div className="search-panel"><div className="search-head"><label className="eyebrow" htmlFor="global-search">Search products</label><button type="button" onClick={() => setSearchOpen(false)} aria-label="Close search">×</button></div><input id="global-search" type="search" autoFocus placeholder="Try “shola rose” or “pine cone”" value={search} onChange={(event) => setSearch(event.target.value)} />{search && <div className="search-results">{searchResults.length ? searchResults.map((product) => <a href={`#p-${product.id}`} onClick={() => setSearchOpen(false)} key={product.id}><ImagePlate id={product.imgs[0]} alt={product.name} /><span><b>{product.name}</b><small>{collectionFor(product.cat)?.name}</small></span><i>→</i></a>) : <p>No products found. Try another search.</p>}</div>}<p className="search-hint">Search across {PRODUCTS.length} dried flower and décor products.</p></div>
      </div>}
      {lightboxIndex !== null && routeProduct && productGallery[lightboxIndex] && (
        <div className="lightbox-overlay" role="dialog" aria-modal="true" aria-label={`${routeProduct.name} photo viewer`} onClick={(event) => { if (event.target === event.currentTarget) setLightboxIndex(null); }}>
          <button type="button" className="lightbox-close" aria-label="Close photo viewer" onClick={() => setLightboxIndex(null)}>×</button>
          {productGallery.length > 1 && <button type="button" className="lightbox-prev" aria-label="Previous photo" onClick={() => setLightboxIndex((index) => index === null ? productGallery.length - 1 : (index - 1 + productGallery.length) % productGallery.length)}>←</button>}
          <img src={imageUrl(productGallery[lightboxIndex])} alt={routeProduct.name} />
          {productGallery.length > 1 && <button type="button" className="lightbox-next" aria-label="Next photo" onClick={() => setLightboxIndex((index) => index === null ? 0 : (index + 1) % productGallery.length)}>→</button>}
          <p>{routeProduct.name} · {lightboxIndex + 1} / {productGallery.length}</p>
        </div>
      )}
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}

function PageHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: React.ReactNode;
  description: string;
}) {
  return <section className="phead"><div className="wrap"><div className="crumbs"><a href="#home">Home</a><i>/</i><span>{eyebrow}</span></div><div className="row"><div className="t"><span className="eyebrow">{eyebrow}</span><h1 className="display h1" style={{ marginTop: 18 }}>{title}</h1></div><p className="d">{description}</p></div></div></section>;
}

function Band({ title, description }: { title: React.ReactNode; description: string }) {
  return <section className="band"><div className="wrap"><h2 className="display h2">{title}</h2><div className="side"><p>{description}</p><a className="link" href="#collections">Explore the collections <span aria-hidden="true">→</span></a></div></div></section>;
}

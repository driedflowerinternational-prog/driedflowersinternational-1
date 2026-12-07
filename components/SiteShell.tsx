"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { initSite, onRoute } from "@/lib/site";
import { fcolsHTML, menuColHTML, mnavHTML } from "@/lib/views";

const WA_HREF =
  "https://wa.me/919330355214?text=Hello%20Dried%20Flower%20International%2C%20I%27d%20like%20to%20enquire%20about%20your%20products.";

const removeSelf = (e: React.SyntheticEvent<HTMLImageElement>) => e.currentTarget.remove();

/* The site chrome is split around each page's <main id="app">, which Next.js renders per route. */

/** Header, mobile menu and search overlay. */
export function SiteTop() {
  return (
    <>
      <header className="hdr" id="hdr">
        <div className="wrap">
          <a className="brand" href="/" aria-label="Dried Flower International — home">
            <img src="/logo.png" alt="Dried Flower International logo" onError={removeSelf} />
            <span className="wm">
              <b>Dried Flower International</b>
              <i>Kolkata · Since 1997</i>
            </span>
          </a>
          <nav className="nav" aria-label="Main">
            <a href="/products/blue-pine" data-r="p-blue-pine" className="sig">Blue Pine</a>
            <div className="dd">
              <button id="nav-col" aria-haspopup="true">Collections</button>
              <div className="menu" id="menu-col" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: menuColHTML() }} />
            </div>
            <div className="dd">
              <button id="nav-cus" aria-haspopup="true">Customisation</button>
              <div className="menu">
                <a href="/customisation/pine-cones">Pine cones</a>
                <a href="/customisation/bleaching-colouring">Bleaching &amp; Colouring</a>
                <a href="/customisation/flocking">Flocking</a>
              </div>
            </div>
            <a href="/process" data-r="process">Our Process</a>
            <a href="/about" data-r="about">About</a>
            <a href="/contact" data-r="contact">Contact</a>
          </nav>
          <div className="tools">
            <button className="srchbtn" id="srchBtn" type="button" aria-label="Search products and pages" title="Search (press /)">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="M15.5 15.5 21 21" />
              </svg>
            </button>
            <button className="mode" id="modeBtn" type="button" aria-label="Switch to light mode" title="Switch to light mode">
              <svg className="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                <circle cx="12" cy="12" r="4.2" />
                <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
              </svg>
              <svg className="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
              </svg>
            </button>
            <button className="bag" id="bagBtn" aria-label="Open enquiry list">
              <span className="lbl">Enquiry</span>
              <span className="n" id="bagN">0</span>
            </button>
            <button className="burger" id="burger" aria-label="Menu">
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
        <div className="prog" id="prog"></div>
      </header>
      <nav className="mnav" id="mnav" aria-label="Mobile" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: mnavHTML() }} />
      <div className="so" id="so" role="dialog" aria-modal="true" aria-label="Search">
        <div className="in">
          <div className="bar">
            <label htmlFor="soq" className="eyebrow" style={{ position: "absolute", left: "-9999px" }}>Search</label>
            <input id="soq" type="text" enterKeyHint="search" placeholder="Search Blue Pine, lotus pod, shola rose…" autoComplete="off" />
            <button className="x" id="soX" aria-label="Close search">✕</button>
          </div>
          <div id="soRes"></div>
          <p className="keys">
            <kbd>↑</kbd> <kbd>↓</kbd> to move · <kbd>Enter</kbd> to open · <kbd>Esc</kbd> to close
          </p>
        </div>
      </div>
    </>
  );
}

/** Footer, WhatsApp button, enquiry drawer, lightbox and toasts; also starts the client behaviour. */
export function SiteBottom() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    initSite({
      push: (path) => router.push(path, { scroll: false }),
      replace: (path) => router.replace(path, { scroll: false }),
      prefetch: (path) => router.prefetch(path),
    });
  }, [router]);

  useEffect(() => {
    onRoute(pathname);
  }, [pathname]);

  return (
    <>
      <footer className="ftr">
        <div className="wrap">
          <div className="big">
            Nature is <em>forever.</em>
          </div>
          <div className="cols">
            <div>
              <div className="logo">
                <img src="/logo.png" alt="Dried Flower International" onError={removeSelf} />
              </div>
              <p className="prose">
                Producer and exporter of natural dried flowers, exotics, potpourri, shola flowers and handmade décor. Sustainably sourced, crafted in Kolkata, shipped worldwide.
              </p>
            </div>
            <div>
              <h5>Collections</h5>
              <ul id="fcols" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: fcolsHTML() }} />
            </div>
            <div>
              <h5>Company</h5>
              <ul>
                <li><a href="/about">About</a></li>
                <li><a href="/process">Our Process</a></li>
                <li><a href="/products/blue-pine">Blue Pine</a></li>
                <li><a href="/customisation/pine-cones">Pine cones</a></li>
                <li><a href="/customisation/bleaching-colouring">Bleaching &amp; Colouring</a></li>
                <li><a href="/customisation/flocking">Flocking</a></li>
                <li><a href="/contact">Contact</a></li>
              </ul>
            </div>
            <div>
              <h5>Get in touch</h5>
              <ul>
                <li>+91 98310 19188</li>
                <li><a href={WA_HREF} target="_blank" rel="noopener">+91 93303 55214 (WhatsApp)</a></li>
                <li>info@driedflowersintl.com</li>
                <li>226, Badu Road, Nirala Garden, Digberia, Madhyamgram, Kolkata 700128</li>
                <li><a href="https://www.instagram.com/shapremexim" target="_blank" rel="noopener">Instagram ↗</a></li>
              </ul>
            </div>
          </div>
          <div className="base">
            <span>© 2026 Dried Flower International. All rights reserved.</span>
            <span>Natural · Handcrafted · Exported worldwide</span>
          </div>
        </div>
      </footer>

      <a className="wa" href={WA_HREF} target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp, +91 93303 55214">
        <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
          <path d="M16.04 3C8.86 3 3.03 8.82 3.03 16c0 2.3.6 4.54 1.75 6.52L3 29l6.65-1.74A12.95 12.95 0 0 0 16.04 29C23.2 29 29.03 23.18 29.03 16S23.2 3 16.04 3zm0 23.68c-1.97 0-3.9-.53-5.58-1.53l-.4-.24-3.95 1.03 1.05-3.85-.26-.4A10.63 10.63 0 0 1 5.37 16c0-5.89 4.79-10.68 10.68-10.68 5.88 0 10.67 4.79 10.67 10.68 0 5.88-4.79 10.68-10.68 10.68zm5.86-8c-.32-.16-1.9-.94-2.2-1.04-.29-.11-.5-.16-.72.16-.21.32-.82 1.04-1 1.25-.19.21-.37.24-.69.08-.32-.16-1.36-.5-2.59-1.6-.96-.85-1.6-1.9-1.79-2.22-.19-.32-.02-.5.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.1-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.83.68.77.24 1.47.21 2.02.13.62-.09 1.9-.78 2.17-1.53.27-.75.27-1.39.19-1.53-.08-.13-.29-.21-.61-.37z" />
        </svg>
        <span>Chat on WhatsApp</span>
      </a>
      <div className="mbar" id="mbar" aria-hidden="true">
        <span id="mbarSum"></span>
        <button className="btn solid" type="button" id="mbarAdd" tabIndex={-1}>Add to enquiry +</button>
      </div>
      <button className="totop" id="totop" aria-label="Back to top">
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <circle className="bg" cx="24" cy="24" r="22" />
          <circle className="fg" id="totopRing" cx="24" cy="24" r="22" />
        </svg>
        <b>↑</b>
      </button>
      <div className="scrim" id="scrim"></div>
      <aside className="drawer" id="drawer" aria-label="Enquiry list">
        <div className="dh">
          <h3>Enquiry list</h3>
          <button id="drawerX" aria-label="Close">✕</button>
        </div>
        <div className="items" id="drawerItems"></div>
        <div className="foot">
          <p className="note">Add the pieces you&apos;re interested in, then send one enquiry for sizes, colours, packing and pricing.</p>
          <a className="btn solid" href="/contact" id="drawerGo">
            Send enquiry <span className="arr">→</span>
          </a>
        </div>
      </aside>
      <div className="peek" id="peek">
        <div className="plate">
          <img alt="" />
        </div>
      </div>
      <div className="lb" id="lb" role="dialog" aria-modal="true" aria-label="Photo viewer">
        <img alt="" />
        <p className="cap"></p>
        <button className="x" aria-label="Close">✕</button>
        <button className="pv" aria-label="Previous photo">←</button>
        <button className="nx" aria-label="Next photo">→</button>
      </div>
      <div className="toast" id="toast" role="status" aria-live="polite"></div>
    </>
  );
}

/*
 * URL scheme. Views are identified internally by the route keys used by the original
 * hash router ("home", "c-shola", "p-blue-pine", ...); each key has one real, crawlable path.
 */
const STATIC: Record<string, string> = {
  home: "/",
  collections: "/collections",
  about: "/about",
  process: "/process",
  pine: "/customisation/pine-cones",
  bleaching: "/customisation/bleaching-colouring",
  flocking: "/customisation/flocking",
  contact: "/contact",
};
const STATIC_BY_PATH: Record<string, string> = Object.fromEntries(Object.entries(STATIC).map(([k, p]) => [p, k]));

export function keyToPath(key: string): string | null {
  if (STATIC[key]) return STATIC[key];
  if (key.startsWith("c-") && key.length > 2) return "/collections/" + key.slice(2);
  if (key.startsWith("p-") && key.length > 2) return "/products/" + key.slice(2);
  return null;
}

export function pathToKey(path: string): string | null {
  const p = path.length > 1 ? path.replace(/\/+$/, "") : path;
  if (STATIC_BY_PATH[p]) return STATIC_BY_PATH[p];
  let m = p.match(/^\/collections\/([A-Za-z0-9-]+)$/);
  if (m) return "c-" + m[1];
  m = p.match(/^\/products\/([A-Za-z0-9-]+)$/);
  if (m) return "p-" + m[1];
  return null;
}

/** Rewrite the original in-page links (href="#p-blue-pine") to real paths (href="/products/blue-pine"). */
export const linkify = (html: string) =>
  html.replace(/href="#([A-Za-z0-9-]+)"/g, (m, key: string) => {
    const path = keyToPath(key);
    return path ? `href="${path}"` : m;
  });

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Dried Flower International",
    short_name: "Dried Flower Intl",
    description: "Natural dried flowers, exotics, potpourri and shola flowers from Kolkata, since 1997.",
    start_url: "/",
    display: "browser",
    background_color: "#141511",
    theme_color: "#141511",
    icons: [{ src: "/logo.png", sizes: "any", type: "image/png" }],
  };
}

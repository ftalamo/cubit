import type { MetadataRoute } from "next";
import { strings } from "@/content/strings.es-CL";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: strings.app.title,
    short_name: strings.app.title,
    description: strings.app.description,
    lang: "es-CL",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "landscape",
    background_color: "#c9ecff",
    theme_color: "#7cc8f2",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

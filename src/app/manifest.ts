import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Japorms — Personal Wardrobe",
    short_name: "Japorms",
    description:
      "Manage your personal wardrobe, capture items to buy, analyze gaps, and track your style budget.",
    start_url: "/",
    display: "standalone",
    background_color: "#F8F7F4",
    theme_color: "#78836A",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "The Cakeist Hestia — Homemade Cakes in Madurai",
    short_name: "Cakeist Hestia",
    description:
      "Homemade birthday cakes, custom cakes, brownies, and cupcakes in Theppakulam, Madurai, Tamil Nadu.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFF7EB",
    theme_color: "#F7C8D8",
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}

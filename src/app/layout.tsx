import type { Metadata } from "next";
import {
  Playfair_Display,
  Plus_Jakarta_Sans,
  Great_Vibes,
} from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { CartProvider } from "@/components/cart/CartContext";
import { BakeryJsonLd } from "@/components/seo/BakeryJsonLd";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const greatVibes = Great_Vibes({
  variable: "--font-script",
  subsets: ["latin"],
  weight: ["400"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default:
      "The Cakeist Hestia | Best Homemade Cakes & Home Bakery in Theppakulam, Madurai",
    template: "%s | The Cakeist Hestia — Madurai Home Bakery",
  },
  description:
    "Order fresh homemade birthday cakes, custom theme cakes, eggless cakes, cupcakes, and brownies in Theppakulam, Chinna Anuppanadi & Madurai. Baked fresh to order by Sasmitha.",
  keywords: [
    "The Cakeist Hestia",
    "Homemade cakes Madurai",
    "Cake shop in Theppakulam Madurai",
    "Home baker in Madurai",
    "Home baking Madurai",
    "Birthday cakes Madurai",
    "Custom cakes Theppakulam",
    "Eggless cakes Madurai",
    "Fresh brownies and cupcakes Madurai",
    "Best home bakery Chinna Anuppanadi Madurai",
    "Small cake shop Madurai",
    "Order cake on WhatsApp Madurai",
  ],
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  other: {
    "geo.region": "IN-TN",
    "geo.placename": "Theppakulam, Madurai",
    "geo.position": "9.9114;78.1489",
    ICBM: "9.9114, 78.1489",
  },
  openGraph: {
    title:
      "The Cakeist Hestia — Homemade Cakes & Custom Bakery in Theppakulam, Madurai",
    description:
      "Freshly baked homemade birthday cakes, custom cakes, cupcakes, and brownies in Theppakulam, Madurai. Order directly via WhatsApp.",
    url: siteUrl,
    siteName: "The Cakeist Hestia",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/images/logo.png",
        width: 512,
        height: 512,
        alt: "The Cakeist Hestia — Madurai Home Bakery Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Cakeist Hestia | Homemade Cakes in Theppakulam, Madurai",
    description:
      "Handcrafted Happiness, One Cake at a Time. Fresh homemade cakes in Madurai.",
    images: ["/images/logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${playfair.variable} ${jakarta.variable} ${greatVibes.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-[#FFF7EB] text-[#5C352A] selection:bg-[#F7C8D8] selection:text-[#5C352A]"
      >
        <BakeryJsonLd />
        <ToastProvider>
          <CartProvider>{children}</CartProvider>
        </ToastProvider>
      </body>
    </html>
  );
}

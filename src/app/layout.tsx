import type { Metadata } from "next";
import {
  Playfair_Display,
  Plus_Jakarta_Sans,
  Great_Vibes,
} from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { CartProvider } from "@/components/cart/CartContext";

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
    default: "The Cakeist Hestia | Handcrafted Homemade Cakes in Madurai",
    template: "%s | The Cakeist Hestia",
  },
  description:
    "Every Cake Tells a Sweet Story. Freshly baked homemade birthday cakes, custom cakes, cupcakes, brownies, and desserts in Madurai, Tamil Nadu by Sasmitha.",
  keywords: [
    "The Cakeist Hestia",
    "Homemade cakes Madurai",
    "Custom cakes Madurai",
    "Birthday cakes Madurai",
    "Home baker Tamil Nadu",
    "Eggless cakes Madurai",
    "Cupcakes and brownies Madurai",
  ],
  openGraph: {
    title: "The Cakeist Hestia — Every Cake Tells a Sweet Story",
    description:
      "Handcrafted homemade cakes, cupcakes, brownies, and custom desserts baked with love in Madurai, Tamil Nadu.",
    url: siteUrl,
    siteName: "The Cakeist Hestia",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/images/logo.png",
        width: 512,
        height: 512,
        alt: "The Cakeist Hestia Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Cakeist Hestia | Homemade Cakes in Madurai",
    description:
      "Handcrafted Happiness, One Cake at a Time. Order custom homemade cakes via WhatsApp.",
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
        className="min-h-full flex flex-col bg-[#FFE8F0] text-[#5C352A] selection:bg-[#F7C8D8] selection:text-[#5C352A]"
      >
        <ToastProvider>
          <CartProvider>{children}</CartProvider>
        </ToastProvider>
      </body>
    </html>
  );
}

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Product, SiteSettingsMap } from "@/types/database";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function computeProductUnitPrice(
  product: Product,
  sizeLabel: string,
  flavourName: string,
  isEggless: boolean
): number {
  const base = Number(product.base_price) || 0;
  const sizeObj = product.sizes?.find((s) => s.label === sizeLabel);
  const flavourObj = product.flavours?.find((f) => f.name === flavourName);
  const egglessDelta =
    isEggless && product.customization_options?.allow_eggless
      ? Number(product.customization_options.eggless_price_delta || 0)
      : 0;

  return (
    base +
    Number(sizeObj?.price_delta || 0) +
    Number(flavourObj?.price_delta || 0) +
    egglessDelta
  );
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsMap = {
  hero: {
    heading: "Handcrafted Happiness, One Cake at a Time.",
    subtitle: "Freshly baked with love, specially made for your sweetest moments.",
    tagline: "Every Cake Tells a Sweet Story.",
    hero_images: [],
  },
  about: {
    heading: "Made with Love, Baked with Passion.",
    baker_name: "Sasmitha",
    baker_role: "Engineering Student & Home Baker",
    story:
      "Hi, I'm Sasmitha, an Engineering student with a big passion for baking. While pursuing my engineering degree, I'm also building my dream of creating beautiful cakes and desserts.\n\nMadurai-based Home Baker, crafting fresh, homemade cakes and desserts with love.\n\nEvery creation is made with love, creativity and the best quality I can deliver. I'm always learning and improving to bring you better cakes and desserts.\n\nYour support means the world to me. Thank you for being part of my journey. Let's bake something beautiful together!",
    baker_image_url: "",
  },
  contact: {
    brand_name: "The Cakeist Hestia",
    location:
      "186, Maruthupandiyar Nagar 7th Street, Opposite to Angalaparameshwari Temple, Anuppanadi, Theppakulam Road, Madurai 625009",
    whatsapp_number: "9025658985",
    youtube_url: "https://www.youtube.com/@TheCakeistHestia",
    instagram_url: "https://www.instagram.com/",
    email: "",
  },
  business: {
    is_accepting_orders: true,
    delivery_charge: 60,
    free_delivery_threshold: 1500,
    minimum_order_amount: 300,
    lead_time_hours: 24,
    unavailable_message:
      "We are currently taking a short baking break. Please check back soon or message us on WhatsApp!",
  },
  payment: {
    upi_id: "9025658985@upi",
    upi_name: "Sasmitha - The Cakeist Hestia",
    payment_instructions:
      "Pay via UPI or Cash on Delivery/Pickup. Please share your payment screenshot on WhatsApp along with your Order ID.",
    qr_code_url: "",
  },
};

export function buildGoogleMapsUrl(address: string): string {
  if (!address || address.toLowerCase().includes("186")) {
    return "https://maps.app.goo.gl/CRYkSPRkXbYPSvuH9";
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    address
  )}`;
}

export function buildWhatsAppOrderUrl(params: {
  whatsappNumber: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  deliveryDate: string;
  deliveryTime: string;
  items: Array<{
    productName: string;
    imageUrl?: string;
    size: string;
    flavour: string;
    quantity: number;
    unitPrice: number;
    itemTotal: number;
    isEggless?: boolean;
    customMessage?: string;
  }>;
  subtotal: number;
  deliveryCharge: number;
  total: number;
  instructions?: string;
}): string {
  const cleanDigits = params.whatsappNumber.replace(/\D/g, "");
  const phoneWithCountry = cleanDigits.startsWith("91")
    ? cleanDigits
    : `91${cleanDigits}`;

  const itemsText = params.items
    .map((item, idx) => {
      const lines = [
        `${idx + 1}. ${item.productName}`,
        item.imageUrl ? `Product Image: ${item.imageUrl}` : null,
        `Size: ${item.size || "Standard"}`,
        `Flavour: ${item.flavour || "Classic"}`,
        item.isEggless ? `Preference: Eggless` : `Preference: Regular`,
        item.customMessage ? `Cake Message: "${item.customMessage}"` : null,
        `Quantity: ${item.quantity}`,
        `Unit Price: ₹${item.unitPrice}`,
        `Item Total: ₹${item.itemTotal}`,
      ].filter(Boolean);
      return lines.join("\n");
    })
    .join("\n\n");

  const message = `Hello The Cakeist Hestia!

I would like to place an order.

Order ID: ${params.orderNumber}

Customer Name: ${params.customerName}

Phone: ${params.phone}

Delivery Address: ${params.address}

Delivery Date: ${params.deliveryDate}

Delivery Time: ${params.deliveryTime}

Order Items:
${itemsText}

Subtotal: ₹${params.subtotal}

Delivery Charge: ₹${params.deliveryCharge}

Grand Total: ₹${params.total}

Special Instructions: ${params.instructions?.trim() || "None"}

Please confirm my order. Thank you!`;

  return `https://wa.me/${phoneWithCountry}?text=${encodeURIComponent(message)}`;
}

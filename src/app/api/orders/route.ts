import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  buildWhatsAppOrderUrl,
  computeProductUnitPrice,
  DEFAULT_SITE_SETTINGS,
} from "@/lib/utils";
import {
  computeCustomCakePrice,
  type CustomCakeConfig,
} from "@/lib/custom-cake";
import type {
  BusinessSettings,
  ContactSettings,
  Product,
} from "@/types/database";

const orderItemInputSchema = z.object({
  product_id: z.string().min(1),
  quantity: z.number().int().min(1).max(50),
  size: z.string().max(80).default(""),
  flavour: z.string().max(80).default(""),
  customization: z
    .object({
      is_eggless: z.boolean().default(false),
      custom_message: z.string().max(400).default(""),
    })
    .default({ is_eggless: false, custom_message: "" }),
});

const createOrderSchema = z.object({
  customer_name: z.string().min(2, "Full name is required").max(100),
  customer_phone: z
    .string()
    .min(10, "Valid phone number is required")
    .max(20),
  fulfillment_type: z.enum(["delivery", "pickup"]),
  delivery_address: z.string().max(300).default(""),
  delivery_area: z.string().max(120).default(""),
  delivery_date: z.string().min(4, "Delivery date is required"),
  delivery_time: z.string().min(2, "Delivery time slot is required"),
  payment_method: z.enum(["cod", "upi"]).default("cod"),
  payment_reference: z.string().max(120).optional().default(""),
  occasion_details: z.string().max(200).optional().default(""),
  special_instructions: z.string().max(500).optional().default(""),
  items: z.array(orderItemInputSchema).min(1, "Cart cannot be empty"),
});

function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `TCH-${y}${m}${d}-${rand}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || "Invalid checkout details.",
        },
        { status: 400 }
      );
    }

    const input = parsed.data;

    if (
      input.fulfillment_type === "delivery" &&
      (input.delivery_address.trim().length < 5 ||
        input.delivery_area.trim().length < 2)
    ) {
      return NextResponse.json(
        { error: "Please provide delivery address and area for delivery." },
        { status: 400 }
      );
    }

    const admin = createAdminClient();

    // 1. Load business & contact settings from DB
    const { data: settingsRows } = await admin
      .from("site_settings")
      .select("setting_key, setting_value")
      .in("setting_key", ["business", "contact"]);

    let business: BusinessSettings = { ...DEFAULT_SITE_SETTINGS.business };
    let contact: ContactSettings = { ...DEFAULT_SITE_SETTINGS.contact };

    for (const row of settingsRows || []) {
      if (row.setting_key === "business" && row.setting_value) {
        business = { ...business, ...row.setting_value };
      }
      if (row.setting_key === "contact" && row.setting_value) {
        contact = { ...contact, ...row.setting_value };
      }
    }

    if (!business.is_accepting_orders) {
      return NextResponse.json(
        {
          error:
            business.unavailable_message ||
            "We are currently not accepting new orders.",
        },
        { status: 400 }
      );
    }

    // 2. Fetch referenced standard products from Supabase (NEVER trust client prices)
    const standardProductIds = Array.from(
      new Set(
        input.items
          .filter((item) => !item.product_id.startsWith("custom-cake::"))
          .map((item) => item.product_id)
      )
    );
    const productMap = new Map<string, Product>();
    if (standardProductIds.length > 0) {
      const { data: dbProducts, error: prodError } = await admin
        .from("products")
        .select("*")
        .in("id", standardProductIds);

      if (prodError || !dbProducts) {
        return NextResponse.json(
          { error: "Unable to verify products. Please try again." },
          { status: 500 }
        );
      }

      for (const p of dbProducts as Product[]) {
        productMap.set(p.id, p);
      }
    }

    // 3. Validate availability and calculate server-side totals
    let subtotal = 0;
    const verifiedItems: Array<{
      product_id: string | null;
      product_name: string;
      image_url: string;
      quantity: number;
      size: string;
      flavour: string;
      customization: { is_eggless: boolean; custom_message: string };
      unit_price: number;
      total_price: number;
    }> = [];

    const siteOrigin =
      process.env.NEXT_PUBLIC_SITE_URL ||
      request.headers.get("origin") ||
      "http://localhost:3000";

    for (const item of input.items) {
      if (item.product_id.startsWith("custom-cake::")) {
        let parsedConfig: CustomCakeConfig;
        try {
          parsedConfig = JSON.parse(
            item.product_id.slice("custom-cake::".length)
          ) as CustomCakeConfig;
        } catch {
          return NextResponse.json(
            { error: "Invalid custom cake configuration." },
            { status: 400 }
          );
        }

        const customPricing = computeCustomCakePrice(parsedConfig);
        const unitPrice = customPricing.unitPrice;
        const totalPrice = unitPrice * item.quantity;
        subtotal += totalPrice;

        const toppingsList = customPricing.toppings
          .map((t) => t.name)
          .join(", ");
        const customSummary = [
          `Frosting: ${customPricing.frosting.name}`,
          `Drip: ${customPricing.drip.name}`,
          toppingsList ? `Toppings: ${toppingsList}` : null,
          parsedConfig.occasion ? `Occasion: ${parsedConfig.occasion}` : null,
          parsedConfig.cakeMessage
            ? `Cake Message: "${parsedConfig.cakeMessage}"`
            : null,
          parsedConfig.designNotes
            ? `Design Notes: ${parsedConfig.designNotes}`
            : null,
        ]
          .filter(Boolean)
          .join(" | ");

        verifiedItems.push({
          product_id: null,
          product_name: `Custom Cake (${customPricing.tier.label})`,
          image_url: `${siteOrigin}/images/logo.png`,
          quantity: item.quantity,
          size: customPricing.tier.weight,
          flavour: customPricing.sponge.name,
          customization: {
            is_eggless: Boolean(parsedConfig.isEggless),
            custom_message: customSummary,
          },
          unit_price: unitPrice,
          total_price: totalPrice,
        });
        continue;
      }

      const product = productMap.get(item.product_id);
      if (!product || !product.is_active) {
        return NextResponse.json(
          { error: "One or more products are no longer available." },
          { status: 400 }
        );
      }
      if (!product.is_available) {
        return NextResponse.json(
          { error: `"${product.name}" is currently sold out.` },
          { status: 400 }
        );
      }

      const unitPrice = computeProductUnitPrice(
        product,
        item.size,
        item.flavour,
        item.customization.is_eggless
      );
      const totalPrice = unitPrice * item.quantity;
      subtotal += totalPrice;

      const rawImg = product.images?.[0] || "/images/logo.png";
      const absoluteImg = rawImg.startsWith("http")
        ? rawImg
        : `${siteOrigin}${rawImg.startsWith("/") ? "" : "/"}${rawImg}`;

      verifiedItems.push({
        product_id: product.id,
        product_name: product.name,
        image_url: absoluteImg,
        quantity: item.quantity,
        size: item.size || product.sizes?.[0]?.label || "Standard",
        flavour: item.flavour || product.flavours?.[0]?.name || "Classic",
        customization: {
          is_eggless: Boolean(item.customization.is_eggless),
          custom_message: (item.customization.custom_message || "").trim(),
        },
        unit_price: unitPrice,
        total_price: totalPrice,
      });
    }

    if (subtotal < Number(business.minimum_order_amount || 0)) {
      return NextResponse.json(
        {
          error: `Minimum order amount is ₹${business.minimum_order_amount}.`,
        },
        { status: 400 }
      );
    }

    const baseDelivery =
      input.fulfillment_type === "pickup"
        ? 0
        : Number(business.delivery_charge || 0);
    const freeThreshold = Number(business.free_delivery_threshold || 0);
    const deliveryCharge =
      input.fulfillment_type === "delivery" &&
      freeThreshold > 0 &&
      subtotal >= freeThreshold
        ? 0
        : baseDelivery;

    const totalAmount = subtotal + deliveryCharge;
    const orderNumber = generateOrderNumber();

    const combinedInstructions = [
      input.occasion_details ? `Occasion: ${input.occasion_details}` : null,
      input.special_instructions ? input.special_instructions.trim() : null,
      input.payment_method === "upi" && input.payment_reference
        ? `UPI Ref: ${input.payment_reference.trim()}`
        : null,
    ]
      .filter(Boolean)
      .join(" | ");

    const paymentStatus =
      input.payment_method === "upi" && input.payment_reference.trim()
        ? "Payment Pending"
        : "Unpaid";

    // 4. Insert Order
    const { data: createdOrder, error: orderError } = await admin
      .from("orders")
      .insert({
        order_number: orderNumber,
        customer_name: input.customer_name.trim(),
        customer_phone: input.customer_phone.trim(),
        delivery_address:
          input.fulfillment_type === "pickup"
            ? "Self Pickup - Madurai"
            : input.delivery_address.trim(),
        delivery_area:
          input.fulfillment_type === "pickup"
            ? "Pickup"
            : input.delivery_area.trim(),
        delivery_date: input.delivery_date,
        delivery_time: input.delivery_time,
        fulfillment_type: input.fulfillment_type,
        subtotal,
        delivery_charge: deliveryCharge,
        total_amount: totalAmount,
        payment_method: input.payment_method,
        payment_status: paymentStatus,
        payment_reference: input.payment_reference?.trim() || null,
        order_status: "Pending Confirmation",
        special_instructions: combinedInstructions || null,
      })
      .select("*")
      .single();

    if (orderError || !createdOrder) {
      console.error("Order insert error:", orderError);
      return NextResponse.json(
        { error: "Could not save order. Please try again." },
        { status: 500 }
      );
    }

    // 5. Insert Order Items
    const itemsToInsert = verifiedItems.map((vi) => ({
      order_id: createdOrder.id,
      product_id: vi.product_id,
      product_name: vi.product_name,
      quantity: vi.quantity,
      size: vi.size,
      flavour: vi.flavour,
      customization: vi.customization,
      unit_price: vi.unit_price,
      total_price: vi.total_price,
    }));

    const { error: itemsError } = await admin
      .from("order_items")
      .insert(itemsToInsert);

    if (itemsError) {
      console.error("Order items insert error:", itemsError);
    }

    // 6. Build prefilled WhatsApp URL
    const whatsappUrl = buildWhatsAppOrderUrl({
      whatsappNumber: contact.whatsapp_number || "9025658985",
      orderNumber,
      customerName: input.customer_name.trim(),
      phone: input.customer_phone.trim(),
      address:
        input.fulfillment_type === "pickup"
          ? "Self Pickup (Madurai)"
          : `${input.delivery_address.trim()}, ${input.delivery_area.trim()}`,
      deliveryDate: input.delivery_date,
      deliveryTime: input.delivery_time,
      items: verifiedItems.map((vi) => ({
        productName: vi.product_name,
        imageUrl: vi.image_url,
        size: vi.size,
        flavour: vi.flavour,
        quantity: vi.quantity,
        unitPrice: vi.unit_price,
        itemTotal: vi.total_price,
        isEggless: vi.customization.is_eggless,
        customMessage: vi.customization.custom_message,
      })),
      subtotal,
      deliveryCharge,
      total: totalAmount,
      instructions: combinedInstructions,
    });

    return NextResponse.json({
      orderId: createdOrder.id,
      orderNumber,
      subtotal,
      deliveryCharge,
      totalAmount,
      orderStatus: "Pending Confirmation",
      whatsappUrl,
    });
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unexpected server error while placing order.",
      },
      { status: 500 }
    );
  }
}

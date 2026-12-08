import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEFAULT_SITE_SETTINGS } from "@/lib/utils";
import type { ContactSettings } from "@/types/database";

const customOrderSchema = z.object({
  customer_name: z.string().min(2, "Full name is required").max(100),
  customer_phone: z
    .string()
    .min(10, "Valid WhatsApp / mobile number is required")
    .max(20),
  fulfillment_type: z.enum(["delivery", "pickup"]).default("delivery"),
  delivery_address: z.string().max(300).default(""),
  delivery_area: z.string().max(120).default(""),
  delivery_date: z.string().min(4, "Preferred date is required"),
  delivery_time: z.string().min(2, "Preferred time slot is required"),
  cake_weight: z.string().max(60).default("1 kg"),
  flavour: z.string().max(100).default("Custom / As Suggested"),
  is_eggless: z.boolean().default(false),
  suggestion_message: z
    .string()
    .min(3, "Please describe your custom cake idea or record a voice note")
    .max(1000),
  reference_images: z.array(z.string().url()).max(5).default([]),
  voice_note_url: z.string().url().optional().nullable(),
});

function generateCustomOrderNumber(): string {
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
    const parsed = customOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Please complete all required custom order fields.",
        },
        { status: 400 }
      );
    }

    const input = parsed.data;
    if (
      input.fulfillment_type === "delivery" &&
      input.delivery_address.trim().length < 5
    ) {
      return NextResponse.json(
        { error: "Please enter your delivery address." },
        { status: 400 }
      );
    }

    const admin = createAdminClient();

    const { data: contactRow } = await admin
      .from("site_settings")
      .select("setting_value")
      .eq("setting_key", "contact")
      .single();

    const contact: ContactSettings = {
      ...DEFAULT_SITE_SETTINGS.contact,
      ...(contactRow?.setting_value || {}),
    };

    const orderNumber = generateCustomOrderNumber();
    const addressDisplay =
      input.fulfillment_type === "pickup"
        ? "Self Pickup - Madurai"
        : [input.delivery_address.trim(), input.delivery_area.trim()]
            .filter(Boolean)
            .join(", ");

    const { data: createdOrder, error: orderError } = await admin
      .from("orders")
      .insert({
        order_number: orderNumber,
        customer_name: input.customer_name.trim(),
        customer_phone: input.customer_phone.trim(),
        delivery_address: addressDisplay,
        delivery_area:
          input.fulfillment_type === "pickup"
            ? "Pickup"
            : input.delivery_area.trim() || "Madurai",
        delivery_date: input.delivery_date,
        delivery_time: input.delivery_time,
        fulfillment_type: input.fulfillment_type,
        subtotal: 0,
        delivery_charge: 0,
        total_amount: 0,
        payment_method: "cod",
        payment_status: "Unpaid",
        order_status: "Pending Confirmation",
        special_instructions: input.suggestion_message.trim(),
      })
      .select("*")
      .single();

    if (orderError || !createdOrder) {
      return NextResponse.json(
        { error: "Could not save your custom order. Please try again." },
        { status: 500 }
      );
    }

    await admin.from("order_items").insert({
      order_id: createdOrder.id,
      product_id: null,
      product_name: "Custom Cake Request (Quote Pending)",
      quantity: 1,
      size: input.cake_weight,
      flavour: input.flavour,
      customization: {
        is_eggless: input.is_eggless,
        custom_message: input.suggestion_message.trim(),
        reference_images: input.reference_images,
        voice_note_url: input.voice_note_url || null,
      },
      unit_price: 0,
      total_price: 0,
    });

    const cleanDigits = (contact.whatsapp_number || "9025658985").replace(
      /\D/g,
      ""
    );
    const waNumber = cleanDigits.startsWith("91")
      ? cleanDigits
      : `91${cleanDigits}`;

    const imagesText =
      input.reference_images.length > 0
        ? input.reference_images
            .map((url, idx) => `Reference Photo ${idx + 1}: ${url}`)
            .join("\n")
        : "Reference Photos: None attached";

    const voiceText = input.voice_note_url
      ? `Voice Note Audio: ${input.voice_note_url}`
      : "Voice Note: None";

    const waMessage = `Hello The Cakeist Hestia!

I would like to place a CUSTOM CAKE ORDER.

Order ID: ${orderNumber}
Customer Name: ${input.customer_name.trim()}
Phone: ${input.customer_phone.trim()}
Address: ${addressDisplay}
Delivery Date: ${input.delivery_date}
Delivery Time: ${input.delivery_time}

Weight / Size: ${input.cake_weight}
Flavour: ${input.flavour}
Preference: ${input.is_eggless ? "100% Eggless" : "Regular"}

Customer Suggestion / Message:
${input.suggestion_message.trim()}

${imagesText}

${voiceText}

Please review and share the price & confirm my custom order. Thank you!`;

    const whatsappUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
      waMessage
    )}`;

    return NextResponse.json({
      orderId: createdOrder.id,
      orderNumber,
      whatsappUrl,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unexpected error submitting custom order.",
      },
      { status: 500 }
    );
  }
}

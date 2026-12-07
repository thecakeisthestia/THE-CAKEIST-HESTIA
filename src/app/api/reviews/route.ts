import { NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const reviewSchema = z.object({
  customer_name: z.string().min(2).max(80),
  rating: z.number().int().min(1).max(5),
  review_text: z.string().min(10).max(500),
  image_url: z.string().url().optional().nullable(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = reviewSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid review input" },
        { status: 400 }
      );
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Database is not configured yet." },
        { status: 503 }
      );
    }

    const { error } = await supabase.from("reviews").insert({
      customer_name: parsed.data.customer_name.trim(),
      rating: parsed.data.rating,
      review_text: parsed.data.review_text.trim(),
      image_url: parsed.data.image_url || null,
      is_approved: false,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to submit review." },
      { status: 500 }
    );
  }
}

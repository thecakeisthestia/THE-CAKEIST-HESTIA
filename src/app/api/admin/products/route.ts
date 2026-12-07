import { NextResponse } from "next/server";
import {
  extractStoragePath,
  requireAdminUser,
} from "@/lib/supabase/auth-admin";
import { slugify } from "@/lib/utils";

export async function POST(request: Request) {
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const name = String(body.name || "").trim();
  if (!name) {
    return NextResponse.json(
      { error: "Product name is required" },
      { status: 400 }
    );
  }

  const slug =
    String(body.slug || "").trim() ||
    `${slugify(name)}-${Math.random().toString(36).slice(2, 6)}`;

  const { data, error } = await auth.adminClient
    .from("products")
    .insert({
      name,
      slug,
      description: String(body.description || ""),
      category_id: body.category_id || null,
      base_price: Number(body.base_price || 0),
      images: Array.isArray(body.images) ? body.images : [],
      sizes: Array.isArray(body.sizes) ? body.sizes : [],
      flavours: Array.isArray(body.flavours) ? body.flavours : [],
      customization_options: body.customization_options || {
        allow_eggless: true,
        eggless_price_delta: 50,
        allow_custom_message: true,
        max_message_length: 60,
      },
      is_active: body.is_active ?? true,
      is_available: body.is_available ?? true,
      is_featured: body.is_featured ?? false,
      sort_order: Number(body.sort_order || 0),
    })
    .select("*, category:categories(*)")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ product: data });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const id = String(body.id || "");
  if (!id) {
    return NextResponse.json(
      { error: "Product ID is required" },
      { status: 400 }
    );
  }

  const updates: Record<string, unknown> = {};
  const allowedFields = [
    "name",
    "slug",
    "description",
    "category_id",
    "base_price",
    "images",
    "sizes",
    "flavours",
    "customization_options",
    "is_active",
    "is_available",
    "is_featured",
    "sort_order",
  ];

  for (const field of allowedFields) {
    if (field in body) {
      updates[field] = body[field];
    }
  }

  const { data, error } = await auth.adminClient
    .from("products")
    .update(updates)
    .eq("id", id)
    .select("*, category:categories(*)")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ product: data });
}

export async function DELETE(request: Request) {
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { error: "Product ID is required" },
      { status: 400 }
    );
  }

  // Fetch images first so we can clean up Supabase Storage
  const { data: existing } = await auth.adminClient
    .from("products")
    .select("images")
    .eq("id", id)
    .single();

  const { error } = await auth.adminClient
    .from("products")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (existing?.images && Array.isArray(existing.images)) {
    const paths = existing.images
      .map((url: string) => extractStoragePath(url, "product-images"))
      .filter((p: string | null): p is string => Boolean(p));

    if (paths.length > 0) {
      await auth.adminClient.storage.from("product-images").remove(paths);
    }
  }

  return NextResponse.json({ success: true });
}

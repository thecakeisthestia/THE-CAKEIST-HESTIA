import { NextResponse } from "next/server";
import {
  extractStoragePath,
  requireAdminUser,
} from "@/lib/supabase/auth-admin";

export async function POST(request: Request) {
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const imageUrl = String(body.image_url || "").trim();
  if (!imageUrl) {
    return NextResponse.json(
      { error: "Media URL is required" },
      { status: 400 }
    );
  }

  const { data, error } = await auth.adminClient
    .from("gallery")
    .insert({
      image_url: imageUrl,
      media_type: body.media_type === "video" ? "video" : "image",
      caption: String(body.caption || ""),
      category: String(body.category || "Custom Cakes"),
      sort_order: Number(body.sort_order || 0),
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ item: data });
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
      { error: "Gallery item ID is required" },
      { status: 400 }
    );
  }

  const updates: Record<string, unknown> = {};
  if ("caption" in body) updates.caption = String(body.caption || "");
  if ("category" in body) updates.category = String(body.category || "Custom Cakes");
  if ("sort_order" in body) updates.sort_order = Number(body.sort_order || 0);

  const { data, error } = await auth.adminClient
    .from("gallery")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ item: data });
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
      { error: "Gallery item ID is required" },
      { status: 400 }
    );
  }

  const { data: existing } = await auth.adminClient
    .from("gallery")
    .select("image_url")
    .eq("id", id)
    .single();

  const { error } = await auth.adminClient
    .from("gallery")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (existing?.image_url) {
    const path = extractStoragePath(existing.image_url, "gallery-media");
    if (path) {
      await auth.adminClient.storage.from("gallery-media").remove([path]);
    }
  }

  return NextResponse.json({ success: true });
}

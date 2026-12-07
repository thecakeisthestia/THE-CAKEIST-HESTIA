import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/supabase/auth-admin";

const ALLOWED_BUCKETS = new Set([
  "product-images",
  "gallery-media",
  "site-assets",
  "review-images",
]);

export async function POST(request: Request) {
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  const bucket = String(formData.get("bucket") || "product-images");

  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  if (!ALLOWED_BUCKETS.has(bucket)) {
    return NextResponse.json({ error: "Invalid storage bucket" }, { status: 400 });
  }

  const ext = file.name.split(".").pop() || "jpg";
  const fileName = `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}.${ext}`;

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const { error: uploadError } = await auth.adminClient.storage
    .from(bucket)
    .upload(fileName, buffer, {
      contentType: file.type || "application/octet-stream",
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 400 });
  }

  const { data } = auth.adminClient.storage
    .from(bucket)
    .getPublicUrl(fileName);

  return NextResponse.json({ url: data.publicUrl });
}

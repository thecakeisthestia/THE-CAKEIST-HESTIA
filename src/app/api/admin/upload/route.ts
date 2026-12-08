import { NextResponse } from "next/server";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { requireAdminUser } from "@/lib/supabase/auth-admin";

const execFileAsync = promisify(execFile);

const ALLOWED_BUCKETS = new Set([
  "product-images",
  "gallery-media",
  "site-assets",
  "review-images",
]);

async function tryRemoveBackground(
  inputBuffer: Buffer,
  originalExt: string
): Promise<{ buffer: Buffer; ext: string; contentType: string } | null> {
  const tmpDir = os.tmpdir();
  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const inPath = path.join(tmpDir, `cake-in-${stamp}.${originalExt}`);
  const outPath = path.join(tmpDir, `cake-out-${stamp}.png`);
  const scriptPath = path.join(process.cwd(), "scripts", "remove_bg.py");

  try {
    await fs.writeFile(inPath, inputBuffer);
    await execFileAsync("python", [scriptPath, inPath, outPath], {
      timeout: 45000,
    });
    const outBuffer = await fs.readFile(outPath);
    return {
      buffer: outBuffer,
      ext: "png",
      contentType: "image/png",
    };
  } catch (err) {
    console.warn("Auto background removal skipped:", err);
    return null;
  } finally {
    await fs.unlink(inPath).catch(() => {});
    await fs.unlink(outPath).catch(() => {});
  }
}

async function tryConvertVideoToWebm(
  inputBuffer: Buffer,
  originalExt: string
): Promise<{ buffer: Buffer; ext: string; contentType: string } | null> {
  const tmpDir = os.tmpdir();
  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const inPath = path.join(tmpDir, `vid-in-${stamp}.${originalExt}`);
  const outPath = path.join(tmpDir, `vid-out-${stamp}.webm`);
  const scriptPath = path.join(process.cwd(), "scripts", "convert_video.py");

  try {
    await fs.writeFile(inPath, inputBuffer);
    await execFileAsync("python", [scriptPath, inPath, outPath], {
      timeout: 90000,
    });
    const outBuffer = await fs.readFile(outPath);
    if (outBuffer.length === 0) return null;
    return {
      buffer: outBuffer,
      ext: "webm",
      contentType: "video/webm",
    };
  } catch (err) {
    console.warn("Auto video conversion skipped:", err);
    return null;
  } finally {
    await fs.unlink(inPath).catch(() => {});
    await fs.unlink(outPath).catch(() => {});
  }
}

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

  const origExt = (file.name.split(".").pop() || "jpg").toLowerCase();
  const arrayBuffer = await file.arrayBuffer();
  let uploadBuffer: Buffer = Buffer.from(arrayBuffer);
  let finalExt = origExt;
  let contentType = file.type || "application/octet-stream";

  // Automatically remove background for product images so they render as 3D cutouts
  if (bucket === "product-images" && file.type.startsWith("image/")) {
    const cutout = await tryRemoveBackground(uploadBuffer, origExt);
    if (cutout) {
      uploadBuffer = cutout.buffer;
      finalExt = cutout.ext;
      contentType = cutout.contentType;
    }
  }

  // Automatically convert uploaded gallery videos to web-optimized VP8 WebM
  if (bucket === "gallery-media" && file.type.startsWith("video/")) {
    const converted = await tryConvertVideoToWebm(uploadBuffer, origExt);
    if (converted) {
      uploadBuffer = converted.buffer;
      finalExt = converted.ext;
      contentType = converted.contentType;
    }
  }

  const fileName = `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}.${finalExt}`;

  const { error: uploadError } = await auth.adminClient.storage
    .from(bucket)
    .upload(fileName, uploadBuffer, {
      contentType,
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

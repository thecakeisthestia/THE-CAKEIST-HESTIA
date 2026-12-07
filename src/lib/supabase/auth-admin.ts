import { createServerSupabaseClient } from "./server";
import { createAdminClient } from "./admin";

export async function requireAdminUser() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { ok: false as const, status: 503, error: "Supabase not configured" };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false as const, status: 401, error: "Unauthorized" };
  }

  const adminClient = createAdminClient();
  const { data: profile } = await adminClient
    .from("profiles")
    .select("id, email, full_name, role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    return { ok: false as const, status: 403, error: "Forbidden: Admin only" };
  }

  return { ok: true as const, user, profile, adminClient };
}

export function extractStoragePath(
  publicUrl: string,
  bucketName: string
): string | null {
  try {
    const marker = `/storage/v1/object/public/${bucketName}/`;
    const idx = publicUrl.indexOf(marker);
    if (idx === -1) return null;
    return decodeURIComponent(publicUrl.slice(idx + marker.length));
  } catch {
    return null;
  }
}

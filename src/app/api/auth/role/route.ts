import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ authenticated: false, role: null });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ authenticated: false, role: null });
  }

  try {
    const admin = createAdminClient();
    const { data: profile } = await admin
      .from("profiles")
      .select("role, full_name, email")
      .eq("id", user.id)
      .single();

    return NextResponse.json({
      authenticated: true,
      role: profile?.role || "customer",
      full_name: profile?.full_name || user.user_metadata?.full_name || "",
      email: profile?.email || user.email || "",
    });
  } catch {
    return NextResponse.json({
      authenticated: true,
      role: "customer",
      full_name: user.user_metadata?.full_name || "",
      email: user.email || "",
    });
  }
}

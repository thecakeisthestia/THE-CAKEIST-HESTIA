import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/supabase/auth-admin";

export async function PUT(request: Request) {
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const settingKey = String(body.setting_key || "").trim();
  const settingValue = body.setting_value;

  if (!settingKey || typeof settingValue !== "object" || settingValue === null) {
    return NextResponse.json(
      { error: "Valid setting_key and setting_value are required" },
      { status: 400 }
    );
  }

  const { data, error } = await auth.adminClient
    .from("site_settings")
    .upsert(
      {
        setting_key: settingKey,
        setting_value: settingValue,
      },
      { onConflict: "setting_key" }
    )
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ setting: data });
}

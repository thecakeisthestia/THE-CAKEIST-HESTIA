import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/supabase/auth-admin";

export async function PATCH(request: Request) {
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const id = String(body.id || "");
  if (!id) {
    return NextResponse.json(
      { error: "Inquiry ID is required" },
      { status: 400 }
    );
  }

  const { data, error } = await auth.adminClient
    .from("contact_messages")
    .update({ is_resolved: Boolean(body.is_resolved) })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ inquiry: data });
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
      { error: "Inquiry ID is required" },
      { status: 400 }
    );
  }

  const { error } = await auth.adminClient
    .from("contact_messages")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}

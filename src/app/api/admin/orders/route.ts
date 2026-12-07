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
      { error: "Order ID is required" },
      { status: 400 }
    );
  }

  const updates: Record<string, unknown> = {};
  if ("order_status" in body) updates.order_status = body.order_status;
  if ("payment_status" in body) updates.payment_status = body.payment_status;
  if ("internal_notes" in body) updates.internal_notes = body.internal_notes;

  const { data, error } = await auth.adminClient
    .from("orders")
    .update(updates)
    .eq("id", id)
    .select("*, order_items(*)")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ order: data });
}

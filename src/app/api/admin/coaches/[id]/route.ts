import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, isValidAdminPassword } from "@/lib/supabase-admin";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const password = req.headers.get("x-admin-password");
  if (!isValidAdminPassword(password)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const updates = await req.json();

  // Whitelist of fields an admin is allowed to change. Prevents arbitrary
  // column writes if the request body ever contains unexpected keys.
  const allowedFields = [
    "name",
    "price",
    "price_unit",
    "experience_level",
    "experience_years",
    "record_wins",
    "record_losses",
    "response_time",
    "availability",
    "bio",
    "contact_email",
    "icon",
    "status",
  ];
  const sanitized = Object.fromEntries(
    Object.entries(updates).filter(([key]) => allowedFields.includes(key))
  );

  const supabase = createAdminClient();
  const { error } = await supabase.from("coaches").update(sanitized).eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const password = req.headers.get("x-admin-password");
  if (!isValidAdminPassword(password)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const supabase = createAdminClient();
  const { error } = await supabase.from("coaches").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

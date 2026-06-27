import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, isValidAdminPassword } from "@/lib/supabase-admin";

export async function GET(req: NextRequest) {
  const password = req.headers.get("x-admin-password");
  if (!isValidAdminPassword(password)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("coaches")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ coaches: data });
}

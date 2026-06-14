import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const today = new Date().toISOString().split("T")[0];

  const [totalRes, pendingRes, todayRes, completedRes] = await Promise.all([
    supabaseAdmin.from("bookings").select("id", { count: "exact", head: true }),
    supabaseAdmin
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    supabaseAdmin
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("date", today),
    supabaseAdmin
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("status", "completed"),
  ]);

  return NextResponse.json({
    total: totalRes.count ?? 0,
    pending: pendingRes.count ?? 0,
    today: todayRes.count ?? 0,
    completed: completedRes.count ?? 0,
  });
}

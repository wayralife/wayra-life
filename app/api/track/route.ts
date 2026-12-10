import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Anonymous visitor code: a hash of today's date, a server secret, the IP
 * address and the browser's user agent. The IP itself is never stored, and
 * because the date is part of the hash the code changes every day, so a
 * visitor cannot be followed across days.
 */
function dailyVisitorId(req: NextRequest): string {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";
  const ua = req.headers.get("user-agent") ?? "";
  const day = new Date().toISOString().slice(0, 10);
  const secret =
    process.env.TRACKING_SALT ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  return createHash("sha256")
    .update(`${day}|${secret}|${ip}|${ua}`)
    .digest("hex")
    .slice(0, 32);
}

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const path = typeof body.path === "string" ? body.path.slice(0, 500) : null;
    const locale =
      typeof body.locale === "string" ? body.locale.slice(0, 10) : null;
    const visitorId = dailyVisitorId(req);
    const referrer =
      typeof body.referrer === "string" ? body.referrer.slice(0, 500) : null;

    if (!path || !locale) {
      return NextResponse.json({ ok: false }, { status: 200 });
    }

    const supabase = createAdminClient();
    await supabase.from("page_views").insert({
      path,
      locale,
      visitor_id: visitorId,
      referrer,
    });
  } catch (err) {
    console.error("Failed to record page view", err);
  }

  return NextResponse.json({ ok: true });
}
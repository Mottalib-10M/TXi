// Reçoit les erreurs des navigateurs (src/lib/client-error.ts) et les suit dans PostHog (client_error).
import { NextRequest, NextResponse } from "next/server";
import { scrub, sendMonitorEvent } from "@/lib/monitor";

const str = (v: unknown, max: number) => (typeof v === "string" ? scrub(v.slice(0, max)) : undefined);

export async function POST(request: NextRequest) {
  const raw = await request.text();
  if (raw.length > 2000) return new NextResponse(null, { status: 413 });
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  const message = str(body.message, 500);
  if (!message) return new NextResponse(null, { status: 400 });
  sendMonitorEvent("client_error", {
    message,
    path: str(body.path, 200),
    source: str(body.source, 200),
    digest: str(body.digest, 40),
    browser: scrub((request.headers.get("user-agent") || "").slice(0, 120)),
  });
  return new NextResponse(null, { status: 204 });
}

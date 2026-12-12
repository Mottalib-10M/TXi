// État du site pour un service de surveillance (ping toutes les 5 min) : 200 si la base répond, 503 sinon.
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { reportError } from "@/lib/monitor";

export const dynamic = "force-dynamic";

export async function GET() {
  const start = Date.now();
  let db = "ok";
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch (error) {
    db = "error";
    reportError("api/health", error);
  }
  const ok = db === "ok";
  return NextResponse.json(
    { ok, db, ms: Date.now() - start, commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? null },
    { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}

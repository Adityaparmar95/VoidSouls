/**
 * MindSpace — API Health
 * GET /api/health
 */

import { NextResponse } from "next/server";
import { fetchStoreStats } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const store = await fetchStoreStats();
  return NextResponse.json({
    success: true,
    service: "mindspace-api",
    status: "ok",
    timestamp: new Date().toISOString(),
    store,
  });
}

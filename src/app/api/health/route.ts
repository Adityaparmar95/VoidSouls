/**
 * MindSpace — API Health
 * GET /api/health
 */

import { NextResponse } from "next/server";
import { getStoreStats } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    success: true,
    service: "mindspace-api",
    status: "ok",
    timestamp: new Date().toISOString(),
    store: getStoreStats(),
  });
}

/**
 * MindSpace — Care API
 * GET /api/care
 *
 * Returns tiered support navigator + crisis resources.
 * No user data — safe to call publicly.
 */

import { NextResponse } from "next/server";
import { getCareTiers, getCrisisResources } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const tiers = getCareTiers();
  const resources = getCrisisResources();

  return NextResponse.json({
    success: true,
    data: {
      tiers,
      crisisResources: resources,
    },
    counts: { tiers: tiers.length, crisisResources: resources.length },
    timestamp: new Date().toISOString(),
  });
}

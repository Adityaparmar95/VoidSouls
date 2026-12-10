/**
 * MindSpace — Join Circle API
 * PUT /api/circles/join   body: { circleId }
 */

import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/session";
import { joinCircleRecord } from "@/lib/store";

const joinCircleSchema = z.object({
  circleId: z.string().min(1, "circleId is required"),
});

export const dynamic = "force-dynamic";

export async function PUT(request: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ success: false, error: "Sign in to join a circle." }, { status: 401 });
    }
    const body = await request.json();
    const parsed = joinCircleSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const circle = await joinCircleRecord(parsed.data.circleId, session.userId);

    if (!circle) {
      return NextResponse.json(
        { success: false, error: "Circle not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: circle,
      message: "Joined circle",
    });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { success: false, error: "Request body must be valid JSON" },
        { status: 400 }
      );
    }
    return NextResponse.json(
      {
        success: false,
        error: "Unable to join circle",
      },
      { status: 500 }
    );
  }
}

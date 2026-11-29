/**
 * MindSpace — Check-ins API
 * GET    /api/check-ins?userId=...   list check-ins (optionally filter by user)
 * POST   /api/check-ins              create a new mood check-in
 */

import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createCheckIn,
  clearCheckIns,
  getCheckIns,
  getMoods,
  getTags,
} from "@/lib/store";
import type { CreateCheckInInput, MoodId } from "@/types";

const createCheckInSchema = z.object({
  userId: z.string().min(1, "userId is required"),
  mood: z.enum([
    "overwhelmed",
    "restless",
    "grounded",
    "hopeful",
    "drained",
    "anxious",
  ]),
  tags: z.array(z.enum(["sleep", "academics", "social", "finances", "health"]))
    .max(5)
    .optional()
    .default([]),
  note: z.string().max(2000).optional(),
});

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId") || undefined;

  const checkIns = getCheckIns(userId);
  const moods = getMoods();
  const tags = getTags();

  return NextResponse.json({
    success: true,
    data: { checkIns, moods, tags },
    count: checkIns.length,
    timestamp: new Date().toISOString(),
  });
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId") || "demo_student";
    const deleted = clearCheckIns(userId);
    return NextResponse.json({ success: true, deleted });
  } catch {
    return NextResponse.json(
      { success: false, error: "Unable to clear check-ins" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createCheckInSchema.safeParse(body);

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

    const input: CreateCheckInInput = parsed.data;
    const checkIn = createCheckIn(input);

    return NextResponse.json(
      {
        success: true,
        data: checkIn,
        message: "Check-in saved",
      },
      { status: 201 }
    );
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
        error: "Unable to save check-in",
      },
      { status: 500 }
    );
  }
}

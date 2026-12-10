/**
 * VoidSouls — Check-ins API
 * GET    /api/check-ins   list check-ins for active user
 * POST   /api/check-ins   create a new mood, energy, & stress check-in
 * DELETE /api/check-ins   clear check-ins for active user
 */

import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/session";
import {
  deleteUserCheckIns,
  fetchCheckIns,
  getMoods,
  getTags,
  saveCheckIn,
} from "@/lib/store";
import type { CreateCheckInInput } from "@/types";

const createCheckInSchema = z.object({
  userId: z.string().min(1).optional(),
  mood: z.enum([
    "overwhelmed",
    "restless",
    "grounded",
    "hopeful",
    "drained",
    "anxious",
  ]),
  energy: z.number().int().min(1).max(5).optional().default(3),
  stress: z.number().int().min(1).max(5).optional().default(3),
  tags: z
    .array(z.enum(["sleep", "academics", "social", "finances", "health"]))
    .max(5)
    .optional()
    .default([]),
  note: z.string().max(2000).optional(),
});

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ success: false, error: "Sign in to view check-ins." }, { status: 401 });
  }

  const checkIns = await fetchCheckIns(session.userId);
  const moods = getMoods();
  const tags = getTags();

  return NextResponse.json({
    success: true,
    data: { checkIns, moods, tags },
    count: checkIns.length,
    userId: session.userId,
    timestamp: new Date().toISOString(),
  });
}

export async function DELETE() {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ success: false, error: "Sign in to manage check-ins." }, { status: 401 });
    }
    const deleted = await deleteUserCheckIns(session.userId);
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

    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ success: false, error: "Sign in to save a check-in." }, { status: 401 });
    }
    const input: CreateCheckInInput = {
      userId: session.userId,
      mood: parsed.data.mood,
      energy: parsed.data.energy,
      stress: parsed.data.stress,
      tags: parsed.data.tags,
      note: parsed.data.note,
    };
    const checkIn = await saveCheckIn(input);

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
        error: error instanceof Error ? error.message : "Failed to save check-in",
      },
      { status: 500 }
    );
  }
}

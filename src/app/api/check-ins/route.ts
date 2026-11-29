/**
 * VoidSouls — Check-ins API
 * GET    /api/check-ins?userId=...   list check-ins for active user
 * POST   /api/check-ins              create a new mood check-in
 * DELETE /api/check-ins?userId=...   clear check-ins for active user
 */

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { SESSION_COOKIE_NAME, decodeSessionCookie } from "@/lib/auth";
import {
  createCheckIn,
  clearCheckIns,
  getCheckIns,
  getMoods,
  getTags,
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
  tags: z
    .array(z.enum(["sleep", "academics", "social", "finances", "health"]))
    .max(5)
    .optional()
    .default([]),
  note: z.string().max(2000).optional(),
});

export const dynamic = "force-dynamic";

async function resolveActiveUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const session = decodeSessionCookie(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  return session?.userId ?? null;
}

export async function GET() {
  const userId = await resolveActiveUserId();
  if (!userId) return NextResponse.json({ success: false, error: "Sign in to view check-ins." }, { status: 401 });

  const checkIns = getCheckIns(userId);
  const moods = getMoods();
  const tags = getTags();

  return NextResponse.json({
    success: true,
    data: { checkIns, moods, tags },
    count: checkIns.length,
    userId,
    timestamp: new Date().toISOString(),
  });
}

export async function DELETE() {
  try {
    const userId = await resolveActiveUserId();
    if (!userId) return NextResponse.json({ success: false, error: "Sign in to manage check-ins." }, { status: 401 });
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

    const userId = await resolveActiveUserId();
    if (!userId) return NextResponse.json({ success: false, error: "Sign in to save a check-in." }, { status: 401 });
    const input: CreateCheckInInput = {
      userId,
      mood: parsed.data.mood,
      tags: parsed.data.tags,
      note: parsed.data.note,
    };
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
        error: error instanceof Error ? error.message : "Failed to save check-in",
      },
      { status: 500 }
    );
  }
}

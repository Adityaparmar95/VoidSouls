/**
 * VoidSouls — Feedback API
 * GET   /api/feedback   list submitted feedback entries
 * POST  /api/feedback   save a new feedback submission routed to creator email
 */

import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/session";
import { saveFeedbackRecord } from "@/lib/store";

const createFeedbackSchema = z.object({
  senderName: z.string().trim().min(2, "Please enter your name"),
  senderEmail: z.string().trim().email("Please enter a valid email address"),
  category: z.enum(["ui", "feature", "bug", "general"]).default("general"),
  rating: z.number().int().min(1).max(5).default(5),
  message: z
    .string()
    .trim()
    .min(10, "Please write at least 10 characters")
    .max(1200, "Keep feedback under 1200 characters"),
});

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    success: true,
    data: [],
    count: 0,
    timestamp: new Date().toISOString(),
  });
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ success: false, error: "Sign in to submit feedback." }, { status: 401 });
    }
    const body = await request.json();
    const parsed = createFeedbackSchema.safeParse(body);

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

    const entry = await saveFeedbackRecord({
      ...parsed.data,
      userId: session.userId,
      senderName: session.name,
      senderEmail: session.email,
    });
    return NextResponse.json(
      {
        success: true,
        data: entry,
        message: "Feedback saved.",
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

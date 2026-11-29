/**
 * VoidSouls — Feedback API
 * GET   /api/feedback   list submitted feedback entries
 * POST  /api/feedback   save a new feedback submission routed to creator email
 */

import { NextResponse } from "next/server";
import { z } from "zod";
import { createFeedbackEntry, getFeedbackEntries } from "@/lib/store";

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
  const entries = getFeedbackEntries();
  return NextResponse.json({
    success: true,
    data: entries,
    count: entries.length,
    recipientEmail: "mr.aditya9893@gmail.com",
    timestamp: new Date().toISOString(),
  });
}

export async function POST(request: Request) {
  try {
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

    const entry = createFeedbackEntry(parsed.data);
    return NextResponse.json(
      {
        success: true,
        data: entry,
        message: "Feedback saved for Aditya Parmar (mr.aditya9893@gmail.com)",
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

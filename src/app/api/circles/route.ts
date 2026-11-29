/**
 * MindSpace — Circles API
 * GET    /api/circles          list all interest circles
 * POST   /api/circles          create a new circle
 * POST   /api/circles/join     join a circle (body: { circleId })
 */

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { createCircle, getCircles } from "@/lib/store";
import { decodeSessionCookie, SESSION_COOKIE_NAME } from "@/lib/auth";
import type { CreateCircleInput } from "@/types";

const createCircleSchema = z.object({
  title: z.string().trim().min(1, "title is required").max(80),
  description: z.string().trim().min(1, "description is required").max(500),
  tag: z.string().trim().min(1, "tag is required").max(40),
  isPrivate: z.boolean().optional().default(false),
});

export const dynamic = "force-dynamic";

export async function GET() {
  const circles = getCircles();
  return NextResponse.json({
    success: true,
    data: circles,
    count: circles.length,
    timestamp: new Date().toISOString(),
  });
}

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const session = decodeSessionCookie(cookieStore.get(SESSION_COOKIE_NAME)?.value);
    if (!session) return NextResponse.json({ success: false, error: "Sign in to create a circle." }, { status: 401 });
    const body = await request.json();
    const parsed = createCircleSchema.safeParse(body);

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

    const input: CreateCircleInput = { ...parsed.data, userId: session.userId };
    const circle = createCircle(input);

    return NextResponse.json(
      {
        success: true,
        data: circle,
        message: "Circle created",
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
        error: "Unable to create circle",
      },
      { status: 500 }
    );
  }
}



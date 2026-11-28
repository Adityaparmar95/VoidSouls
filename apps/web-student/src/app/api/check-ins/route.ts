import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { z } from "zod";

const MoodSchema = z.enum([
  "grounded",
  "hopeful",
  "calm",
  "restless",
  "drained",
  "overwhelmed",
]);

const CreateCheckInSchema = z.object({
  userId: z.string(),
  mood: MoodSchema,
  energy: z.number().min(1).max(5),
  context: z.array(z.string()).default([]),
  note: z.string().optional(),
});

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const limit = Number(searchParams.get("limit")) || 30;

    if (!userId) {
      return NextResponse.json(
        { error: "userId is required" },
        { status: 400 },
      );
    }

    const checkIns = await prisma.moodCheckIn.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    return NextResponse.json(checkIns);
  } catch (error) {
    console.error("Error fetching check-ins:", error);
    return NextResponse.json(
      { error: "Failed to fetch check-ins" },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = CreateCheckInSchema.parse(body);

    const checkIn = await prisma.moodCheckIn.create({
      data: {
        userId: data.userId,
        mood: data.mood,
        energy: data.energy,
        context: data.context,
        note: data.note,
      },
      include: { user: true },
    });

    return NextResponse.json(checkIn, { status: 201 });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error("Error creating check-in:", error);
    return NextResponse.json(
      { error: "Failed to create check-in" },
      { status: 500 },
    );
  }
}

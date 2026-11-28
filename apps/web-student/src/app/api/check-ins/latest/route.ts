import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "userId is required" },
        { status: 400 },
      );
    }

    try {
      const checkIn = await prisma.moodCheckIn.findFirst({
        where: { userId },
        orderBy: { createdAt: "desc" },
        include: { user: true },
      });
      return NextResponse.json(checkIn || null);
    } catch {
      return NextResponse.json(null);
    }
  } catch (error) {
    console.error("Error fetching latest check-in:", error);
    return NextResponse.json(
      { error: "Failed to fetch latest check-in" },
      { status: 500 },
    );
  }
}

import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const days = Number(searchParams.get("days")) || 7;

    if (!userId) {
      return NextResponse.json(
        { error: "userId is required" },
        { status: 400 },
      );
    }

    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const checkIns = await prisma.moodCheckIn.findMany({
        where: {
          userId,
          createdAt: { gte: startDate },
        },
        orderBy: { createdAt: "asc" },
      });

      const moodCounts = checkIns.reduce(
        (acc: Record<string, number>, ci) => {
          acc[ci.mood] = (acc[ci.mood] || 0) + 1;
          return acc;
        },
        {},
      );

      const avgEnergy =
        checkIns.length > 0
          ? checkIns.reduce((sum, ci) => sum + ci.energy, 0) /
            checkIns.length
          : 0;

      return NextResponse.json({
        totalCheckIns: checkIns.length,
        moodDistribution: moodCounts,
        averageEnergy: Math.round(avgEnergy * 10) / 10,
        checkIns,
      });
    } catch {
      return NextResponse.json({
        totalCheckIns: 0,
        moodDistribution: {},
        averageEnergy: 0,
        checkIns: [],
      });
    }
  } catch (error) {
    console.error("Error fetching mood stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch mood stats" },
      { status: 500 },
    );
  }
}

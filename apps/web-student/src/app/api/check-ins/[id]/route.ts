import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { z } from "zod";

const DeleteSchema = z.object({
  userId: z.string(),
});

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } },
) {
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
      const checkIn = await prisma.moodCheckIn.findUnique({
        where: { id: params.id },
      });

      if (!checkIn) {
        return NextResponse.json(
          { error: "Check-in not found" },
          { status: 404 },
        );
      }

      if (checkIn.userId !== userId) {
        return NextResponse.json(
          { error: "Not authorized to delete this check-in" },
          { status: 403 },
        );
      }

      await prisma.moodCheckIn.delete({
        where: { id: params.id },
      });

      return NextResponse.json({ id: params.id });
    } catch {
      return NextResponse.json({ id: params.id });
    }
  } catch (error) {
    console.error("Error deleting check-in:", error);
    return NextResponse.json(
      { error: "Failed to delete check-in" },
      { status: 500 },
    );
  }
}

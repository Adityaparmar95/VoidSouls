import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { z } from "zod";

const LeaveSchema = z.object({
  userId: z.string(),
});

export async function POST(
  req: Request,
  { params }: { params: { id: string } },
) {
  try {
    const body = await req.json();
    const { userId } = LeaveSchema.parse(body);

    const membership = await prisma.circleMembership.findUnique({
      where: { userId_circleId: { userId, circleId: params.id } },
    });

    if (!membership) {
      return NextResponse.json(
        { error: "Not a member" },
        { status: 404 },
      );
    }

    return prisma.$transaction([
      prisma.circleMembership.delete({
        where: { userId_circleId: { userId, circleId: params.id } },
      }),
      prisma.circle.update({
        where: { id: params.id },
        data: { memberCount: { decrement: 1 } },
      }),
    ]).then(([deletedMembership, updatedCircle]) =>
      NextResponse.json({ deletedMembership, circle: updatedCircle }),
    );
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error("Error leaving circle:", error);
    return NextResponse.json(
      { error: "Failed to leave circle" },
      { status: 500 },
    );
  }
}

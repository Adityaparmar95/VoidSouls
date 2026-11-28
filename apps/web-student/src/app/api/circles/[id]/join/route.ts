import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { z } from "zod";

const JoinSchema = z.object({
  userId: z.string(),
});

export async function POST(
  req: Request,
  { params }: { params: { id: string } },
) {
  try {
    const body = await req.json();
    const { userId } = JoinSchema.parse(body);

    const circle = await prisma.circle.findUnique({
      where: { id: params.id },
    });

    if (!circle) {
      return NextResponse.json({ error: "Circle not found" }, { status: 404 });
    }

    const existing = await prisma.circleMembership.findUnique({
      where: { userId_circleId: { userId, circleId: params.id } },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Already a member" },
        { status: 400 },
      );
    }

    return prisma.$transaction([
      prisma.circleMembership.create({
        data: { userId, circleId: params.id },
        include: { circle: true, user: true },
      }),
      prisma.circle.update({
        where: { id: params.id },
        data: { memberCount: { increment: 1 } },
      }),
    ]).then(([membership, updatedCircle]) =>
      NextResponse.json({ membership, circle: updatedCircle }),
    );
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error("Error joining circle:", error);
    return NextResponse.json(
      { error: "Failed to join circle" },
      { status: 500 },
    );
  }
}

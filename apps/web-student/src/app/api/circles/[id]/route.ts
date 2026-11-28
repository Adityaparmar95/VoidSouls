import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

export async function GET(
  req: Request,
  { params }: { params: { id: string } },
) {
  try {
    const circle = await prisma.circle.findUnique({
      where: { id: params.id },
      include: {
        memberships: { include: { user: true } },
        posts: {
          take: 10,
          orderBy: { createdAt: "desc" },
          include: { author: true },
        },
      },
    });

    if (!circle) {
      return NextResponse.json({ error: "Circle not found" }, { status: 404 });
    }

    return NextResponse.json(circle);
  } catch (error) {
    console.error("Error fetching circle:", error);
    return NextResponse.json(
      { error: "Failed to fetch circle" },
      { status: 500 },
    );
  }
}

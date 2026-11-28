import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { z } from "zod";

const CreateCircleSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  topic: z.string().min(1),
  isPrivate: z.boolean().default(false),
  institutionId: z.string(),
});

export async function GET() {
  try {
    const circles = await prisma.circle.findMany({
      include: {
        _count: {
          select: { memberships: true },
        },
      },
      orderBy: { memberCount: "desc" },
    });
    return NextResponse.json(circles);
  } catch (error) {
    console.error("Error fetching circles:", error);
    return NextResponse.json(
      { error: "Failed to fetch circles" },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = CreateCircleSchema.parse(body);

    const circle = await prisma.circle.create({
      data: {
        name: data.name,
        description: data.description,
        topic: data.topic,
        isPrivate: data.isPrivate,
        institutionId: data.institutionId,
      },
    });

    return NextResponse.json(circle, { status: 201 });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error("Error creating circle:", error);
    return NextResponse.json(
      { error: "Failed to create circle" },
      { status: 500 },
    );
  }
}

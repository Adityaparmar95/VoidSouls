import { NextResponse } from "next/server";
import { prisma } from "../../lib/prisma";
import { z } from "zod";

const CreateCircleSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  topic: z.string().min(1),
  isPrivate: z.boolean().default(false),
  institutionId: z.string(),
});

const DEMO_CIRCLES = [
  {
    id: "circle-first-year",
    name: "First-Year Adjustment",
    description: "Navigating the transition to college life together.",
    topic: "transition",
    isStudentLed: true,
    memberCount: 342,
    isPrivate: false,
    institutionId: "inst-001",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    _count: { memberships: 342 },
  },
  {
    id: "circle-imposter-stem",
    name: "Imposter Syndrome in STEM",
    description: "You belong here. Share and support in confidence.",
    topic: "academics",
    isStudentLed: true,
    memberCount: 218,
    isPrivate: false,
    institutionId: "inst-001",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    _count: { memberships: 218 },
  },
  {
    id: "circle-creative",
    name: "Creative Outlets",
    description: "Art, music, writing, and making — no skill required.",
    topic: "creative",
    isStudentLed: true,
    memberCount: 156,
    isPrivate: false,
    institutionId: "inst-001",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    _count: { memberships: 156 },
  },
];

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
  } catch {
    return NextResponse.json(DEMO_CIRCLES);
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = CreateCircleSchema.parse(body);

    try {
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
    } catch {
      const id = `circle-${Date.now()}`;
      const circle = {
        id,
        ...data,
        isStudentLed: true,
        memberCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        _count: { memberships: 0 },
      };
      return NextResponse.json(circle, { status: 201 });
    }
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Failed to create circle" },
      { status: 500 },
    );
  }
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/session";
import { createCirclePostRecord, fetchCirclePosts } from "@/lib/store";

const createPostSchema = z.object({
  topic: z.enum(["Exam Stress", "Loneliness", "Late-Night Overthinking", "Small Wins"]),
  body: z
    .string()
    .trim()
    .min(6, "Share at least 6 characters.")
    .max(500, "Keep your peer reflection under 500 characters."),
  authorAlias: z.string().trim().max(40).optional(),
});

const TOXIC_PATTERN =
  /\b(kill yourself|kys|go die|worthless loser|hate you|stupid idiot|slut|whore)\b/i;

const CRISIS_PATTERN =
  /\b(suicide|kill myself|end my life|self[- ]?harm|hurt myself|want to die|not worth living)\b/i;

function makeAnonymousAlias(userId: string, preferred?: string): string {
  if (preferred && /^[a-zA-Z0-9._-]{3,28}$/.test(preferred)) {
    return preferred;
  }
  const adjectives = ["Quiet", "Calm", "Steady", "Warm", "Clear", "Kind", "Brave"];
  const nouns = ["Fox", "Owl", "Cedar", "River", "Pine", "Cloud", "Lotus"];
  let sum = 0;
  for (let i = 0; i < userId.length; i++) sum += userId.charCodeAt(i);
  const adj = adjectives[sum % adjectives.length];
  const noun = nouns[(sum >> 2) % nouns.length];
  const num = (sum % 89) + 10;
  return `${adj}${noun}-${num}`;
}

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession();
  const posts = await fetchCirclePosts(session?.userId);
  return NextResponse.json({
    success: true,
    data: posts,
    count: posts.length,
    timestamp: new Date().toISOString(),
  });
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Sign in to post in Circles." },
        { status: 401 }
      );
    }

    const parsed = createPostSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Please check your reflection.",
        },
        { status: 400 }
      );
    }

    if (CRISIS_PATTERN.test(parsed.data.body)) {
      return NextResponse.json(
        {
          success: false,
          crisisRedirect: true,
          error:
            "It sounds like you might be in immediate distress. Peer feeds cannot provide urgent crisis help — please open Care & Crisis or call Tele-MANAS (14416) or Vandrevala (+91 9999 666 555) right now.",
        },
        { status: 422 }
      );
    }

    if (TOXIC_PATTERN.test(parsed.data.body)) {
      return NextResponse.json(
        {
          success: false,
          error:
            "VoidSouls Circles keep peer spaces gentle and supportive. Please rephrase without harmful or abusive language.",
        },
        { status: 400 }
      );
    }

    const authorAlias = makeAnonymousAlias(
      session.userId,
      parsed.data.authorAlias || session.alias
    );
    const post = await createCirclePostRecord({
      userId: session.userId,
      authorAlias,
      topic: parsed.data.topic,
      body: parsed.data.body,
    });

    return NextResponse.json({ success: true, data: post }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Could not publish peer reflection.",
      },
      { status: 500 }
    );
  }
}

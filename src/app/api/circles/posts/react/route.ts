import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/session";
import { toggleCirclePostReactionRecord } from "@/lib/store";

const reactSchema = z.object({
  postId: z.string().min(1),
  reaction: z.enum(["hear_you", "strength", "relatable"]),
});

export const dynamic = "force-dynamic";

export async function PUT(request: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Sign in to react to peer posts." },
        { status: 401 }
      );
    }

    const parsed = reactSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: "Invalid reaction." }, { status: 400 });
    }

    const updated = await toggleCirclePostReactionRecord(
      parsed.data.postId,
      session.userId,
      parsed.data.reaction
    );
    if (!updated) {
      return NextResponse.json({ success: false, error: "Post not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Could not update reaction.",
      },
      { status: 500 }
    );
  }
}

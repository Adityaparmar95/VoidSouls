import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/session";
import {
  deleteUserJournalEntries,
  fetchJournalEntries,
  saveJournalEntry,
} from "@/lib/store";

const createJournalSchema = z.object({
  title: z.string().trim().max(120).optional().default(""),
  content: z.string().trim().min(1, "Write a few words first.").max(4000),
});

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ success: false, error: "Sign in to view journal entries." }, { status: 401 });
  }
  const entries = await fetchJournalEntries(session.userId);
  return NextResponse.json({ success: true, data: entries });
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ success: false, error: "Sign in to save journal entries." }, { status: 401 });
    }
    const parsed = createJournalSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Invalid entry." },
        { status: 400 }
      );
    }

    const entry = await saveJournalEntry({
      userId: session.userId,
      title: parsed.data.title || "A reflection",
      content: parsed.data.content,
    });
    return NextResponse.json({ success: true, data: entry }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Could not save entry." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ success: false, error: "Sign in to manage journal entries." }, { status: 401 });
    }
    const deleted = await deleteUserJournalEntries(session.userId);
    return NextResponse.json({ success: true, deleted });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Could not clear journal." },
      { status: 500 }
    );
  }
}

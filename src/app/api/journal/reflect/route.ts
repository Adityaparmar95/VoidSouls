import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/session";
import { generateJournalReflection } from "@/lib/ai-reflection";
import { fetchJournalEntryById, saveJournalReflection } from "@/lib/store";

const reflectSchema = z.object({
  entryId: z.string().min(1),
});

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Sign in to run AI reflection." },
        { status: 401 }
      );
    }

    const parsed = reflectSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid journal entry ID." },
        { status: 400 }
      );
    }

    const entry = await fetchJournalEntryById(parsed.data.entryId, session.userId);
    if (!entry) {
      return NextResponse.json(
        { success: false, error: "Journal entry not found." },
        { status: 404 }
      );
    }

    const reflection = await generateJournalReflection(entry.title, entry.content);
    await saveJournalReflection(entry.id, session.userId, reflection);

    return NextResponse.json({
      success: true,
      data: reflection,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Could not generate AI reflection.",
      },
      { status: 500 }
    );
  }
}

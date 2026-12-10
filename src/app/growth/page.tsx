import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getServerSession } from "@/lib/session";
import { fetchCheckIns, fetchJournalEntries, getMoods } from "@/lib/store";
import { TimelinePanel } from "@/components/timeline-panel";

export const dynamic = "force-dynamic";

export default async function GrowthPage() {
  const session = await getServerSession();
  const userId = session?.userId ?? "demo_student";

  const [checkIns, journalEntries] = await Promise.all([
    fetchCheckIns(userId),
    fetchJournalEntries(userId),
  ]);
  const moods = getMoods();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to VoidSouls sanctuary</span>
        </Link>
      </div>

      <h1 className="sr-only">Account check-in timeline</h1>
      <TimelinePanel
        userId={userId}
        checkIns={checkIns}
        journalEntries={journalEntries}
        moods={moods}
      />
    </div>
  );
}

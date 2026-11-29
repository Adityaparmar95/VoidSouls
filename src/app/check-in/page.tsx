import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getMoods, getTags } from "@/lib/store";
import { MoodCheckInPanel } from "@/components/mood-checkin-panel";

export const dynamic = "force-dynamic";

export default function CheckInPage() {
  const moods = getMoods();
  const tags = getTags();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to workspace</span>
        </Link>
      </div>

      <h1 className="sr-only">Private mood check-in</h1>
      <MoodCheckInPanel moods={moods} tags={tags} />
    </div>
  );
}

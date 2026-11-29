import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getCheckIns, getMoods } from "@/lib/store";
import { TimelinePanel } from "@/components/timeline-panel";

export const dynamic = "force-dynamic";

export default function GrowthPage() {
  const checkIns = getCheckIns("demo_student");
  const moods = getMoods();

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

      <h1 className="sr-only">Private growth timeline</h1>
      <TimelinePanel checkIns={checkIns} moods={moods} />
    </div>
  );
}

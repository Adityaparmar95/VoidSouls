import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getCareTiers, getCrisisResources } from "@/lib/store";
import { CarePanel } from "@/components/care-panel";

export const dynamic = "force-dynamic";

export default function CarePage() {
  const careTiers = getCareTiers();
  const crisisResources = getCrisisResources();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to workspace</span>
        </Link>
      </div>

      <h1 className="sr-only">Care pathways and crisis helplines</h1>
      <CarePanel careTiers={careTiers} crisisResources={crisisResources} />
    </div>
  );
}

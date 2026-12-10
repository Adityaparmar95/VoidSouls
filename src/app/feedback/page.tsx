import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getServerSession } from "@/lib/session";
import { fetchUserFeedbackEntries } from "@/lib/store";
import { FeedbackPanel } from "@/components/feedback-panel";

export const dynamic = "force-dynamic";

export default async function FeedbackPage() {
  const session = await getServerSession();
  const initialFeedback = session
    ? await fetchUserFeedbackEntries(session.userId, session.email)
    : [];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to VoidSouls sanctuary</span>
        </Link>
      </div>

      <h1 className="sr-only">Feedback and Creator Connect — VoidSouls</h1>
      <FeedbackPanel initialFeedback={initialFeedback} />
    </div>
  );
}

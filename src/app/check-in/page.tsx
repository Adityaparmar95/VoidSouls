import Link from "next/link";
import { cookies } from "next/headers";
import { ArrowLeft } from "lucide-react";
import { SESSION_COOKIE_NAME, decodeSessionCookie } from "@/lib/auth";
import { getCheckIns, getMoods, getTags } from "@/lib/store";
import { MoodCheckInPanel } from "@/components/mood-checkin-panel";

export const dynamic = "force-dynamic";

export default async function CheckInPage() {
  const cookieStore = await cookies();
  const session = decodeSessionCookie(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  const userId = session?.userId ?? "demo_student";

  const moods = getMoods();
  const tags = getTags();
  const existing = getCheckIns(userId);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to VoidSouls sanctuary</span>
        </Link>
      </div>

      <h1 className="sr-only">Daily mood check-in</h1>
      <MoodCheckInPanel
        userId={userId}
        moods={moods}
        tags={tags}
        recentCheckInsCount={existing.length}
      />
    </div>
  );
}

import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME, decodeSessionCookie } from "@/lib/auth";
import {
  getCareTiers,
  getCheckIns,
  getCircles,
  getCrisisResources,
  getMoods,
  getTags,
} from "@/lib/store";
import { MindSpaceShell } from "@/components/mindspace-shell";
import { LandingPage } from "@/components/landing-page";
import type { FeedbackEntry } from "@/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const cookieStore = await cookies();
  const session = decodeSessionCookie(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!session) return <LandingPage />;

  const activeUserId = session?.userId ?? "demo_student";

  const initialCheckIns = getCheckIns(activeUserId);
  const initialCircles = getCircles();
  const initialFeedback: FeedbackEntry[] = [];
  const moods = getMoods();
  const tags = getTags();
  const careTiers = getCareTiers();
  const crisisResources = getCrisisResources();

  return (
    <MindSpaceShell
      session={session}
      initialCheckIns={initialCheckIns}
      initialCircles={initialCircles}
      initialFeedback={initialFeedback}
      moods={moods}
      tags={tags}
      careTiers={careTiers}
      crisisResources={crisisResources}
    />
  );
}

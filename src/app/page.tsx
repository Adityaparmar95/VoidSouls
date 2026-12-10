import { getServerSession } from "@/lib/session";
import {
  fetchCheckIns,
  fetchCircles,
  getCareTiers,
  getCrisisResources,
  getMoods,
  getTags,
} from "@/lib/store";
import { MindSpaceShell } from "@/components/mindspace-shell";
import { LandingPage } from "@/components/landing-page";
import type { FeedbackEntry } from "@/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getServerSession();
  if (!session) return <LandingPage />;

  const activeUserId = session.userId;

  const [initialCheckIns, initialCircles] = await Promise.all([
    fetchCheckIns(activeUserId),
    fetchCircles(activeUserId),
  ]);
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

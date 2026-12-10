import { getServerSession } from "@/lib/session";
import {
  fetchCheckIns,
  fetchCirclePosts,
  fetchCircles,
  fetchJournalEntries,
  fetchUserFeedbackEntries,
  getCareTiers,
  getCrisisResources,
  getMoods,
  getTags,
} from "@/lib/store";
import { MindSpaceShell } from "@/components/mindspace-shell";
import { LandingPage } from "@/components/landing-page";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getServerSession();
  if (!session) return <LandingPage />;

  const activeUserId = session.userId;

  const [initialCheckIns, initialCircles, initialCirclePosts, initialJournals, initialFeedback] =
    await Promise.all([
      fetchCheckIns(activeUserId),
      fetchCircles(activeUserId),
      fetchCirclePosts(activeUserId),
      fetchJournalEntries(activeUserId),
      fetchUserFeedbackEntries(activeUserId, session.email),
    ]);
  const moods = getMoods();
  const tags = getTags();
  const careTiers = getCareTiers();
  const crisisResources = getCrisisResources();

  return (
    <MindSpaceShell
      session={session}
      initialCheckIns={initialCheckIns}
      initialCircles={initialCircles}
      initialCirclePosts={initialCirclePosts}
      initialJournals={initialJournals}
      initialFeedback={initialFeedback}
      moods={moods}
      tags={tags}
      careTiers={careTiers}
      crisisResources={crisisResources}
    />
  );
}

import {
  getCareTiers,
  getCheckIns,
  getCircles,
  getCrisisResources,
  getFeedbackEntries,
  getMoods,
  getTags,
} from "@/lib/store";
import { MindSpaceShell } from "@/components/mindspace-shell";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const initialCheckIns = getCheckIns("demo_student");
  const initialCircles = getCircles();
  const initialFeedback = getFeedbackEntries();
  const moods = getMoods();
  const tags = getTags();
  const careTiers = getCareTiers();
  const crisisResources = getCrisisResources();

  return (
    <MindSpaceShell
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

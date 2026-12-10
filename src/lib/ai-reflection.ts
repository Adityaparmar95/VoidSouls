import type { JournalReflection } from "@/types";

export function analyzeJournalPattern(title: string, content: string): JournalReflection {
  const combined = `${title} ${content}`.toLowerCase();
  const triggers: string[] = [];

  if (/\b(exam|test|midterm|end[- ]?sem|assignment|grade|cgpa|gpa|study|syllabus|viva|lab|submission)\b/.test(combined)) {
    triggers.push("Academic & Exam Load");
  }
  if (/\b(sleep|insomnia|late|tired|exhausted|3 ?am|2 ?am|awake|fatigue|drained)\b/.test(combined)) {
    triggers.push("Sleep & Recovery Deficit");
  }
  if (/\b(placement|internship|job|career|future|interview|resume|rejected)\b/.test(combined)) {
    triggers.push("Placement & Future Pressure");
  }
  if (/\b(alone|lonely|hostel|roommate|friend|left out|isolated|family|home|homesick)\b/.test(combined)) {
    triggers.push("Social Connection & Belonging");
  }
  if (/\b(money|fee|rent|loan|budget|afford|mess)\b/.test(combined)) {
    triggers.push("Financial Stress");
  }
  if (/\b(overthink|spiral|panic|anxious|worry|heart racing|scared|overwhelmed)\b/.test(combined)) {
    triggers.push("Late-Night Overthinking");
  }

  if (triggers.length === 0) {
    triggers.push("Everyday Mental Load");
  }

  let distortion = "Balanced Self-Observation";
  let reframe =
    "You named your experience clearly without exaggerating it — noticing patterns early gives you room to respond calmly.";
  let nextStep =
    "Take 60 seconds for a slow 4-4-6 exhale cycle, drink water, and write down just 1 small win from today.";

  if (/\b(always|never|ruined|failure|worthless|everything|nothing works|fail completely)\b/.test(combined)) {
    distortion = "All-or-Nothing Thinking";
    reframe =
      "A hard week or single setback feels absolute in the moment, but progress is made of partial, imperfect steps rather than 0% or 100%.";
    nextStep =
      "Break tomorrow into one 20-minute focus block instead of trying to fix the entire week tonight.";
  } else if (/\b(worst|disaster|can't handle|falling behind|forever|doom|never get)\b/.test(combined)) {
    distortion = "Catastrophizing (Future Forecasting)";
    reframe =
      "Your mind is simulating worst-case scenarios to try to protect you, even though only the next immediate hour is actually in front of you.";
    nextStep =
      "Name 1 factual thing you can control in the next 30 minutes and gently postpone worrying about next month until morning.";
  } else if (/\b(everyone else|smarter|behind everyone|imposter|fake|don't belong|judging me)\b/.test(combined)) {
    distortion = "Comparison & Mind-Reading";
    reframe =
      "You are comparing your private behind-the-scenes effort to other students' polished highlight reels. Most peers feel the exact same quiet doubt.";
    nextStep =
      "Drop into VoidSouls Circles and read or react to one peer reflection so you remember you aren't carrying this solo.";
  } else if (/\b(burnout|exhausted|drained|empty|too much|no energy|stretched thin)\b/.test(combined)) {
    distortion = "Burnout Mental Filtering";
    reframe =
      "Mental exhaustion filters out everything you already handled and magnifies only what remains undone. Rest is repair, not wasted time.";
    nextStep =
      "Choose 1 low-priority task to move to tomorrow and give yourself a screen-free 15-minute wind-down right now.";
  }

  return {
    triggers: triggers.slice(0, 3),
    distortion,
    reframe,
    nextStep,
    generatedAt: new Date().toISOString(),
  };
}

export async function generateJournalReflection(
  title: string,
  content: string
): Promise<JournalReflection> {
  const fallback = analyzeJournalPattern(title, content);
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (!geminiKey) return fallback;

  try {
    const prompt = `You are a calm, empathetic student mental wellness companion (non-clinical). Analyze this student journal entry and reply strictly as valid JSON with keys: triggers (array of 1-3 short strings), distortion (short cognitive pattern label), reframe (1-2 gentle grounded sentences), nextStep (1 small concrete action for tonight). Entry title: ${title}\nEntry: ${content}`;
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.4 },
        }),
        signal: AbortSignal.timeout(7000),
      }
    );
    if (!res.ok) return fallback;
    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return fallback;
    const parsed = JSON.parse(text) as Partial<JournalReflection>;
    if (
      Array.isArray(parsed.triggers) &&
      typeof parsed.distortion === "string" &&
      typeof parsed.reframe === "string" &&
      typeof parsed.nextStep === "string"
    ) {
      return {
        triggers: parsed.triggers.slice(0, 3).map(String),
        distortion: parsed.distortion,
        reframe: parsed.reframe,
        nextStep: parsed.nextStep,
        generatedAt: new Date().toISOString(),
      };
    }
  } catch {
    // Fall back reliably to deterministic clinical pattern analyzer
  }
  return fallback;
}

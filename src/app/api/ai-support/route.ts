import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import type { MoodId } from "@/types";
import { decodeSessionCookie, SESSION_COOKIE_NAME } from "@/lib/auth";

const chatSchema = z.object({
  message: z.string().trim().min(1).max(800),
  selectedMood: z
    .enum(["overwhelmed", "restless", "grounded", "hopeful", "drained", "anxious"])
    .nullable()
    .optional(),
  selectedTags: z.array(z.string()).optional().default([]),
  recentCheckInsCount: z.number().int().min(0).optional().default(0),
});

const CRISIS_PATTERN =
  /\b(suicide|kill myself|end my life|self[- ]?harm|hurt myself|want to die|not worth living)\b/i;

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const session = decodeSessionCookie(cookieStore.get(SESSION_COOKIE_NAME)?.value);
    if (!session) return NextResponse.json({ success: false, error: "Sign in to use the support demo." }, { status: 401 });
    const body = await request.json();
    const parsed = chatSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Please write a short message first." },
        { status: 400 }
      );
    }

    const { message, selectedMood, selectedTags, recentCheckInsCount } = parsed.data;
    const text = message.toLowerCase();

    if (CRISIS_PATTERN.test(text)) {
      return NextResponse.json({
        success: true,
        isCrisis: true,
        reply:
          "You do not have to carry this alone right now. If you may be in immediate danger, contact local emergency services or someone you trust. In India, you can call Tele-MANAS at 14416 or Vandrevala Foundation at +91 9999 666 555. Check iCall's current hours at icallhelpline.org. A live human helper can support you right now.",
        upliftingPhrase:
          "Right now matters one minute at a time. You deserve immediate warmth and real support.",
        suggestedMood: "overwhelmed" as MoodId,
        suggestedTags: ["health"],
        suggestedNoteDraft:
          "Feeling in heavy distress right now and choosing to reach out for immediate support.",
        microAction: "Call 14416 (Tele-MANAS) or open Need Help Now above",
      });
    }

    let suggestedMood: MoodId = selectedMood ?? "grounded";
    const suggestedTags = new Set<string>(selectedTags);

    if (/anxious|panic|worried|nervous|scared|heart racing|stress/.test(text)) {
      suggestedMood = "anxious";
    } else if (/overwhelm|too much|drowning|burnout|cannot cope|can't cope|crushed/.test(text)) {
      suggestedMood = "overwhelmed";
    } else if (/tired|exhaust|drained|sleepy|empty|no energy|fatigue/.test(text)) {
      suggestedMood = "drained";
    } else if (/restless|fidget|cant focus|can't focus|distracted|pacing/.test(text)) {
      suggestedMood = "restless";
    } else if (/better|good|happy|proud|optimistic|hope/.test(text)) {
      suggestedMood = "hopeful";
    } else if (/calm|peace|steady|okay|fine|chill/.test(text)) {
      suggestedMood = "grounded";
    }

    if (/exam|study|class|assignment|grade|lecture|lab|gpa/.test(text)) {
      suggestedTags.add("academics");
    }
    if (/sleep|insomnia|night|nap|tired|late/.test(text)) {
      suggestedTags.add("sleep");
    }
    if (/friend|alone|lonely|roommate|family|home|social/.test(text)) {
      suggestedTags.add("social");
    }
    if (/money|rent|loan|fee|budget|afford/.test(text)) {
      suggestedTags.add("finances");
    }
    if (/headache|body|sick|breath|food|water|health/.test(text)) {
      suggestedTags.add("health");
    }

    let reply = "";
    let upliftingPhrase = "";
    let microAction = "";
    let suggestedNoteDraft = "";

    if (suggestedMood === "anxious") {
      reply =
        "Notice how your brain is trying to solve tomorrow's storm all in one breath. Let's shrink the horizon down to just the next 15 minutes. Name one small thing in front of you, and let me add an anxious check-in draft you can tweak and save to your Timeline.";
      upliftingPhrase =
        "This feeling can change. You only need to take one gentle step at a time.";
      microAction = "Drop your shoulders, unclench your jaw, and take 3 slow 4-4-6 exhales.";
      suggestedNoteDraft =
        "Feeling anxious right now — taking a gentle pause to shrink today down to one next step.";
    } else if (suggestedMood === "overwhelmed") {
      reply =
        "When everything feels stacked at once, you don't need to finish the whole mountain tonight — only pick up one pebble or set two things down. Tell me what is weighing heaviest, or apply this check-in draft directly below.";
      upliftingPhrase =
        "You don't have to carry every outcome tonight. Rest and tiny steps both count as progress.";
      microAction = "Write down just 1 task to keep and 1 task to intentionally postpone until tomorrow.";
      suggestedNoteDraft =
        "Carrying a heavy mental load today — reminding myself I only need to take the next single step.";
    } else if (suggestedMood === "drained") {
      reply =
        "Low energy isn't laziness; it is your nervous system asking for maintenance rather than pressure. Drink a glass of water, soften the brightness, and log this gently in your check-in so your Timeline remembers you showed up even at 20% battery.";
      upliftingPhrase =
        "Low battery doesn't mean low worth. Recharging slowly is productive too.";
      microAction = "Step away from screens for 3 minutes and drink water.";
      suggestedNoteDraft =
        "Low energy today — giving myself permission to move slower and recharge.";
    } else if (suggestedMood === "restless") {
      reply =
        "That jittery restlessness usually happens when energy has nowhere specific to land. Channeling it into one tiny check-in sentence or a quick 60-second Calm Anchor can discharge half that static.";
      upliftingPhrase =
        "Your energy is trying to move — one clear pause helps steer it gently.";
      microAction = "Run the 60s Calm Anchor or stretch for 30 seconds.";
      suggestedNoteDraft =
        "Feeling mentally restless and scattered — parking a few thoughts here to clear space.";
    } else if (suggestedMood === "hopeful") {
      reply =
        "Holding onto a bright spark can help on harder days too. Capture what brought this lightness in your account timeline.";
      upliftingPhrase =
        "Notice what feels light today — small wins quietly compound into resilience.";
      microAction = "Write one sentence thanking yourself for showing up today.";
      suggestedNoteDraft =
        "Feeling noticeably lighter and hopeful today — saving this spark to look back on.";
    } else {
      reply = `Great to check in with yourself${recentCheckInsCount > 0 ? ` (${recentCheckInsCount} reflections saved to your account timeline so far)` : ""}. Share what is shaping your day and I can tune your mood tags or draft a check-in reflection for you.`;
      upliftingPhrase =
        "Checking in when things are steady builds the quiet anchor you lean on when life speeds up.";
      microAction = "Save a 1-line check-in below to anchor today's clarity.";
      suggestedNoteDraft =
        "Feeling steady and present right now — checking in briefly before continuing my day.";
    }

    return NextResponse.json({
      success: true,
      isCrisis: false,
      reply,
      upliftingPhrase,
      suggestedMood,
      suggestedTags: Array.from(suggestedTags),
      suggestedNoteDraft,
      microAction,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "AI companion error",
      },
      { status: 500 }
    );
  }
}

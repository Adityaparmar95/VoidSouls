/**
 * MindSpace — Data Store (Enhanced)
 * File-based JSON persistence with full CRUD.
 * Swap for PostgreSQL/Prisma when scaling — API routes stay the same.
 */

import fs from "fs";
import os from "os";
import path from "path";
import {
  CheckIn,
  CreateCheckInInput,
  Circle,
  CreateCircleInput,
  CareTier,
  CrisisResource,
  MoodDescriptor,
  ContextTag,
  FeedbackEntry,
  CreateFeedbackInput,
} from "@/types";

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "voidsouls-data")
  : path.join(process.cwd(), "data");
const CHECKINS_FILE = path.join(DATA_DIR, "check-ins.json");
const CIRCLES_FILE = path.join(DATA_DIR, "circles.json");
const JOINED_CIRCLES_FILE = path.join(DATA_DIR, "joined-circles.json");
const FEEDBACK_FILE = path.join(DATA_DIR, "feedback.json");

const MOODS: MoodDescriptor[] = [
  {
    id: "overwhelmed",
    label: "Overwhelmed",
    color: "#fb7185",
    bg: "bg-mindspace-overwhelmed",
    dot: "bg-mindspace-overwhelmed",
    emoji: "😵‍💫",
  },
  {
    id: "restless",
    label: "Restless",
    color: "#fbbf24",
    bg: "bg-mindspace-restless",
    dot: "bg-mindspace-restless",
    emoji: "🌀",
  },
  {
    id: "grounded",
    label: "Grounded",
    color: "#34d399",
    bg: "bg-mindspace-grounded",
    dot: "bg-mindspace-grounded",
    emoji: "🧘",
  },
  {
    id: "hopeful",
    label: "Hopeful",
    color: "#60a5fa",
    bg: "bg-mindspace-hopeful",
    dot: "bg-mindspace-hopeful",
    emoji: "🌱",
  },
  {
    id: "drained",
    label: "Drained",
    color: "#94a3b8",
    bg: "bg-mindspace-drained",
    dot: "bg-mindspace-drained",
    emoji: "🪫",
  },
  {
    id: "anxious",
    label: "Anxious",
    color: "#a78bfa",
    bg: "bg-mindspace-anxious",
    dot: "bg-mindspace-anxious",
    emoji: "😰",
  },
];

const TAGS: ContextTag[] = [
  { id: "sleep", label: "Sleep", icon: "🌙" },
  { id: "academics", label: "Academics", icon: "📚" },
  { id: "social", label: "Social", icon: "👥" },
  { id: "finances", label: "Finances", icon: "💰" },
  { id: "health", label: "Health", icon: "💊" },
];

const CARE_TIERS: CareTier[] = [
  {
    id: "self-guided",
    title: "Self-guided tools",
    description:
      "Breathing exercises, grounding audio, and study planners you can use right now.",
    icon: "🌿",
    color: "#34d399",
    bg: "bg-mindspace-grounded/10",
    border: "border-mindspace-grounded/20",
    actionLabel: "Open tools",
    actionUrl: "/resources/self-guided",
  },
  {
    id: "peer-listeners",
    title: "Peer listeners",
    description:
      "Ask your campus wellbeing team whether trained peer listeners are available and what support they offer.",
    icon: "👥",
    color: "#60a5fa",
    bg: "bg-mindspace-hopeful/10",
    border: "border-mindspace-hopeful/20",
    actionLabel: "What to ask",
    actionUrl: "/circles/peer-support",
  },
  {
    id: "campus-counselling",
    title: "Campus counselling",
    description:
      "Learn how to contact your campus counselling service and prepare for a first conversation.",
    icon: "🛡️",
    color: "#6366f1",
    bg: "bg-mindspace-primary/10",
    border: "border-mindspace-primary/20",
    actionLabel: "What to expect",
    actionUrl: "/care/campus-counselling",
  },
  {
    id: "tele-health",
    title: "External / tele-health",
    description: "Consider off-campus support. Confirm credentials, fees, and privacy practices with each provider.",
    icon: "📞",
    color: "#14b8a6",
    bg: "bg-mindspace-accent/10",
    border: "border-mindspace-accent/20",
    actionLabel: "Things to check",
    actionUrl: "/care/tele-health",
  },
];

const CRISIS_RESOURCES: CrisisResource[] = [
  {
    id: "tele-manas",
    name: "Tele-MANAS (India)",
    number: "14416",
    hint: "Free · 24/7",
    region: "IN",
    available247: true,
    sourceUrl: "https://telemanas.mohfw.gov.in/",
  },
  {
    id: "vandrevala",
    name: "Vandrevala Foundation",
    number: "+91 9999 666 555",
    hint: "Call or WhatsApp · 24/7",
    region: "IN",
    available247: true,
    sourceUrl: "https://www.vandrevalafoundation.com/free-counseling/contact-us",
  },
  {
    id: "icall",
    name: "iCall",
    number: "9152987821",
    hint: "Mon–Sat · see current hours",
    region: "IN",
    available247: false,
    sourceUrl: "https://icallhelpline.org/faqs/",
  },
  {
    id: "campus-security",
    name: "Campus security",
    number: "On-campus ext.",
    hint: "Immediate",
    region: "CAMPUS",
    available247: true,
  },
];

const DEFAULT_CIRCLES: Circle[] = [
  {
    id: "circle_first_year",
    title: "First-Year Adjustment",
    description: "Navigating a new campus, routines, and finding your feet together.",
    tag: "New students",
    memberCount: 142,
    isPrivate: false,
    createdAt: new Date().toISOString(),
    isJoined: false,
  },
  {
    id: "circle_imposter_stem",
    title: "Imposter Syndrome in STEM",
    description: "Quiet the inner critic. You belong in that lecture hall.",
    tag: "STEM",
    memberCount: 89,
    isPrivate: false,
    createdAt: new Date().toISOString(),
    isJoined: false,
  },
  {
    id: "circle_creative_outlets",
    title: "Creative Outlets",
    description: "Share art, writing, music — whatever helps you process the week.",
    tag: "Arts",
    memberCount: 124,
    isPrivate: false,
    createdAt: new Date().toISOString(),
    isJoined: false,
  },
  {
    id: "circle_financial_budgeting",
    title: "Financial Budgeting",
    description: "Student loans, part-time jobs, and stretching a tight budget.",
    tag: "Practical",
    memberCount: 67,
    isPrivate: false,
    createdAt: new Date().toISOString(),
    isJoined: false,
  },
  {
    id: "circle_homesickness",
    title: "Homesickness",
    description: "Missing home? You're not alone in missing it.",
    tag: "Support",
    memberCount: 53,
    isPrivate: false,
    createdAt: new Date().toISOString(),
    isJoined: false,
  },
  {
    id: "circle_career_uncertainty",
    title: "Career Uncertainty",
    description: "Not sure what comes after graduation? Talk it through here.",
    tag: "Future",
    memberCount: 91,
    isPrivate: false,
    createdAt: new Date().toISOString(),
    isJoined: false,
  },
];

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJson<T>(file: string, fallback: T): T {
  try {
    if (!fs.existsSync(file)) return fallback;
    const raw = fs.readFileSync(file, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(file: string, data: T): void {
  try {
    ensureDataDir();
    const tempFile = `${file}.${process.pid}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), { encoding: "utf8", mode: 0o600 });
    fs.renameSync(tempFile, file);
  } catch {
    // Keep in-memory state active on read-only serverless filesystems
  }
}

function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

let checkIns: CheckIn[] = readJson(CHECKINS_FILE, []);
let circles: Circle[] = readJson(CIRCLES_FILE, []);
let joinedCircleIds: string[] = readJson(JOINED_CIRCLES_FILE, []);

// Seed default circles if store is empty (first-time setup)
if (circles.length === 0) {
  circles = [...DEFAULT_CIRCLES];
  writeJson(CIRCLES_FILE, circles);
}

export function getCheckIns(userId?: string): CheckIn[] {
  const filtered = userId
    ? checkIns.filter((c) => c.userId === userId)
    : checkIns;
  return [...filtered].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function createCheckIn(input: CreateCheckInInput): CheckIn {
  const checkIn: CheckIn = {
    id: generateId("checkin"),
    userId: input.userId,
    mood: input.mood,
    tags: input.tags ?? [],
    note: input.note ?? undefined,
    createdAt: new Date().toISOString(),
  };
  checkIns = [checkIn, ...checkIns];
  writeJson(CHECKINS_FILE, checkIns);
  return checkIn;
}

export function getCheckInsByUser(userId: string): CheckIn[] {
  return getCheckIns(userId);
}

export function clearCheckIns(userId: string): number {
  const previousCount = checkIns.length;
  checkIns = checkIns.filter((checkIn) => checkIn.userId !== userId);
  writeJson(CHECKINS_FILE, checkIns);
  return previousCount - checkIns.length;
}

export function getCircles(): Circle[] {
  return circles
    .map((circle) => ({ ...circle, isJoined: joinedCircleIds.includes(circle.id) }))
    .sort((a, b) => a.title.localeCompare(b.title));
}

export function createCircle(input: CreateCircleInput): Circle {
  const circle: Circle = {
    id: generateId("circle"),
    title: input.title,
    description: input.description,
    tag: input.tag,
    memberCount: 1,
    isPrivate: input.isPrivate ?? false,
    createdAt: new Date().toISOString(),
    isJoined: true,
  };
  circles = [...circles, circle];
  joinedCircleIds = [...new Set([...joinedCircleIds, circle.id])];
  writeJson(CIRCLES_FILE, circles);
  writeJson(JOINED_CIRCLES_FILE, joinedCircleIds);
  return circle;
}

export function joinCircle(circleId: string): Circle | null {
  const idx = circles.findIndex((c) => c.id === circleId);
  if (idx === -1) return null;
  if (joinedCircleIds.includes(circleId)) return { ...circles[idx], isJoined: true };
  joinedCircleIds = [...joinedCircleIds, circleId];
  writeJson(JOINED_CIRCLES_FILE, joinedCircleIds);
  circles[idx] = { ...circles[idx], memberCount: circles[idx].memberCount + 1 };
  writeJson(CIRCLES_FILE, circles);
  return { ...circles[idx], isJoined: true };
}

export function getMoods(): MoodDescriptor[] {
  return MOODS;
}

export function getTags(): ContextTag[] {
  return TAGS;
}

export function getCareTiers(): CareTier[] {
  return CARE_TIERS;
}

export function getCrisisResources(): CrisisResource[] {
  return CRISIS_RESOURCES;
}

let feedbackEntries: FeedbackEntry[] = readJson(FEEDBACK_FILE, []);

export function getFeedbackEntries(): FeedbackEntry[] {
  return [...feedbackEntries].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function createFeedbackEntry(input: CreateFeedbackInput): FeedbackEntry {
  const entry: FeedbackEntry = {
    id: generateId("feedback"),
    senderName: input.senderName,
    senderEmail: input.senderEmail,
    recipientEmail: "mr.aditya9893@gmail.com",
    category: input.category,
    rating: input.rating,
    message: input.message,
    createdAt: new Date().toISOString(),
  };
  feedbackEntries = [entry, ...feedbackEntries];
  writeJson(FEEDBACK_FILE, feedbackEntries);
  return entry;
}

export function getStoreStats() {
  return {
    checkIns: checkIns.length,
    circles: circles.length,
    feedbackCount: feedbackEntries.length,
    lastUpdated: new Date().toISOString(),
  };
}

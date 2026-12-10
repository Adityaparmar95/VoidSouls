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
  AuthEvent,
  RegisteredAccount,
  JournalEntryRecord,
  JournalReflection,
  CirclePost,
  CirclePostTopic,
  CircleReactionType,
} from "@/types";
import { normalizeEmail, OWNER_EMAIL, userIdFromEmail } from "@/lib/auth";
import {
  decryptAtRest,
  decryptJsonAtRest,
  encryptAtRest,
  encryptJsonAtRest,
} from "@/lib/crypto";
import {
  createSupabaseServerClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "voidsouls-data")
  : path.join(process.cwd(), "data");
const CHECKINS_FILE = path.join(DATA_DIR, "check-ins.json");
const CIRCLES_FILE = path.join(DATA_DIR, "circles.json");
const JOINED_CIRCLES_FILE = path.join(DATA_DIR, "joined-circles.json");
const FEEDBACK_FILE = path.join(DATA_DIR, "feedback.json");
const JOURNAL_FILE = path.join(DATA_DIR, "journal.json");
const CIRCLE_POSTS_FILE = path.join(DATA_DIR, "circle-posts.json");
const ACCOUNTS_FILE = path.join(DATA_DIR, "accounts.json");
const AUTH_EVENTS_FILE = path.join(DATA_DIR, "auth-events.json");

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
    name: "Tele-MANAS (India / MH)",
    number: "14416",
    hint: "Govt Mental Health · Free 24/7",
    region: "IN",
    available247: true,
    sourceUrl: "https://telemanas.mohfw.gov.in/",
  },
  {
    id: "connecting-pune",
    name: "Connecting Trust (Pune)",
    number: "+91 9922004305",
    hint: "Pune Helpline · 12 PM – 8 PM",
    region: "PUNE",
    available247: false,
    sourceUrl: "https://connectingngo.org/",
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
    name: "iCall (TISS Mumbai)",
    number: "+91 9152987821",
    hint: "Mon–Sat · 8 AM – 10 PM",
    region: "IN",
    available247: false,
    sourceUrl: "https://icallhelpline.org/",
  },
  {
    id: "aasra",
    name: "AASRA Suicide Prevention",
    number: "+91 9820466726",
    hint: "Crisis Helpline · 24/7",
    region: "IN",
    available247: true,
    sourceUrl: "https://www.aasra.info/",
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
type StoredAccount = RegisteredAccount & { passwordHash?: string };
let accounts: StoredAccount[] = readJson(ACCOUNTS_FILE, []);
let authEvents: AuthEvent[] = readJson(AUTH_EVENTS_FILE, []);

export function seedDemoCheckInsIfEmpty(userId: string): void {
  const existing = checkIns.filter((c) => c.userId === userId);
  if (existing.length > 0) return;

  const now = Date.now();
  const samples: CheckIn[] = [
    {
      id: generateId("checkin"),
      userId,
      mood: "hopeful",
      tags: ["sleep", "academics"],
      note: "Got 7 hours of sleep and finished one tough assignment earlier than expected.",
      createdAt: new Date(now - 1000 * 60 * 60 * 36).toISOString(),
    },
    {
      id: generateId("checkin"),
      userId,
      mood: "anxious",
      tags: ["academics", "social"],
      note: "Midterm syllabus felt massive today, used the 60s Calm Anchor before studying.",
      createdAt: new Date(now - 1000 * 60 * 60 * 14).toISOString(),
    },
    {
      id: generateId("checkin"),
      userId,
      mood: "grounded",
      tags: ["health"],
      note: "Took an evening walk without my phone — shoulders finally dropped.",
      createdAt: new Date(now - 1000 * 60 * 60 * 3).toISOString(),
    },
  ];
  checkIns = [...samples, ...checkIns];
  writeJson(CHECKINS_FILE, checkIns);
}

export function findAccount(emailInput: string): (RegisteredAccount & { passwordHash?: string }) | null {
  return accounts.find((account) => account.email === normalizeEmail(emailInput)) ?? null;
}

export function registerAccount(input: {
  name: string;
  email: string;
  passwordHash: string;
}): RegisteredAccount | null {
  const email = normalizeEmail(input.email);
  if (accounts.some((account) => account.email === email)) return null;
  const now = new Date().toISOString();
  const created: StoredAccount = {
    userId: userIdFromEmail(email),
    name: input.name.trim(),
    email,
    createdAt: now,
    lastLoginAt: now,
    passwordHash: input.passwordHash,
  };
  accounts = [created, ...accounts];
  writeJson(ACCOUNTS_FILE, accounts);
  const { passwordHash: _passwordHash, ...safeAccount } = created;
  return safeAccount;
}

export function updateAccountLogin(emailInput: string): RegisteredAccount | null {
  const email = normalizeEmail(emailInput);
  const idx = accounts.findIndex((account) => account.email === email);
  if (idx < 0) return null;
  accounts[idx] = { ...accounts[idx], lastLoginAt: new Date().toISOString() };
  writeJson(ACCOUNTS_FILE, accounts);
  const { passwordHash: _passwordHash, ...safeAccount } = accounts[idx];
  return safeAccount;
}

export function recordAuthEvent(input: {
  eventType: "login" | "signup" | "demo";
  userName: string;
  userEmail: string;
  emailDispatched: boolean;
  deliveryNote: string;
}): AuthEvent {
  const evt: AuthEvent = {
    id: generateId("auth"),
    eventType: input.eventType,
    userName: input.userName,
    userEmail: input.userEmail,
    notifyRecipient: process.env.OWNER_NOTIFY_EMAIL || OWNER_EMAIL,
    emailDispatched: input.emailDispatched,
    deliveryNote: input.deliveryNote,
    createdAt: new Date().toISOString(),
  };
  authEvents = [evt, ...authEvents].slice(0, 50);
  writeJson(AUTH_EVENTS_FILE, authEvents);
  return evt;
}

export function getAuthEvents(): AuthEvent[] {
  return [...authEvents].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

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
    recipientEmail: "adityaparmar.9995@gmail.com",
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

async function getDbClient() {
  return await createSupabaseServerClient();
}

export async function fetchCheckIns(userId: string): Promise<CheckIn[]> {
  if (!isSupabaseConfigured()) return getCheckIns(userId);
  try {
    const db = await getDbClient();
    const { data, error } = await db
      .from("check_ins")
      .select("id, user_id, mood, energy, stress, tags, note, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error || !data) return getCheckIns(userId);
    return data.map((row) => ({
      id: row.id,
      userId: row.user_id,
      mood: row.mood as CheckIn["mood"],
      energy: typeof row.energy === "number" ? row.energy : 3,
      stress: typeof row.stress === "number" ? row.stress : 3,
      tags: Array.isArray(row.tags) ? row.tags : [],
      note: row.note ? decryptAtRest(row.note) : undefined,
      createdAt: row.created_at,
    }));
  } catch {
    return getCheckIns(userId);
  }
}

export async function saveCheckIn(input: CreateCheckInInput): Promise<CheckIn> {
  if (!isSupabaseConfigured()) {
    return createCheckIn({
      ...input,
      note: input.note,
    });
  }
  const db = await getDbClient();
  const id = generateId("checkin");
  const encryptedNote = input.note ? encryptAtRest(input.note) : null;
  const { data, error } = await db
    .from("check_ins")
    .insert({
      id,
      user_id: input.userId,
      mood: input.mood,
      energy: input.energy ?? 3,
      stress: input.stress ?? 3,
      tags: input.tags ?? [],
      note: encryptedNote,
    })
    .select("id, user_id, mood, energy, stress, tags, note, created_at")
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to save check-in to Supabase.");
  }

  return {
    id: data.id,
    userId: data.user_id,
    mood: data.mood as CheckIn["mood"],
    energy: typeof data.energy === "number" ? data.energy : 3,
    stress: typeof data.stress === "number" ? data.stress : 3,
    tags: Array.isArray(data.tags) ? data.tags : [],
    note: data.note ? decryptAtRest(data.note) : undefined,
    createdAt: data.created_at,
  };
}

export async function deleteUserCheckIns(userId: string): Promise<number> {
  if (!isSupabaseConfigured()) return clearCheckIns(userId);
  const db = await getDbClient();
  const { data, error } = await db
    .from("check_ins")
    .delete()
    .eq("user_id", userId)
    .select("id");
  if (error) throw new Error(error.message);
  return data?.length ?? 0;
}

export async function fetchCircles(userId?: string): Promise<Circle[]> {
  if (!isSupabaseConfigured()) return getCircles();
  try {
    const db = await getDbClient();
    const { data: circleRows, error } = await db
      .from("circles")
      .select("id, title, description, tag, member_count, is_private, created_at")
      .order("title", { ascending: true });
    if (error || !circleRows || circleRows.length === 0) return getCircles();

    let joinedSet = new Set<string>();
    if (userId) {
      const { data: memberships } = await db
        .from("circle_memberships")
        .select("circle_id")
        .eq("user_id", userId);
      if (memberships) {
        joinedSet = new Set(memberships.map((m) => m.circle_id));
      }
    }

    return circleRows.map((row) => ({
      id: row.id,
      title: row.title,
      description: row.description,
      tag: row.tag,
      memberCount: row.member_count,
      isPrivate: row.is_private,
      createdAt: row.created_at,
      isJoined: joinedSet.has(row.id),
    }));
  } catch {
    return getCircles();
  }
}

export async function createCircleRecord(input: CreateCircleInput): Promise<Circle> {
  if (!isSupabaseConfigured()) return createCircle(input);
  const db = await getDbClient();
  const id = generateId("circle");
  const { data, error } = await db
    .from("circles")
    .insert({
      id,
      title: input.title,
      description: input.description,
      tag: input.tag,
      member_count: 1,
      is_private: input.isPrivate ?? false,
      created_by: input.userId,
    })
    .select("id, title, description, tag, member_count, is_private, created_at")
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Unable to create circle in Supabase.");
  }

  await db
    .from("circle_memberships")
    .upsert({ circle_id: data.id, user_id: input.userId }, { onConflict: "circle_id,user_id" });

  return {
    id: data.id,
    title: data.title,
    description: data.description,
    tag: data.tag,
    memberCount: data.member_count,
    isPrivate: data.is_private,
    createdAt: data.created_at,
    isJoined: true,
  };
}

export async function joinCircleRecord(circleId: string, userId: string): Promise<Circle | null> {
  if (!isSupabaseConfigured()) return joinCircle(circleId);
  const db = await getDbClient();

  const { data: existingCircle } = await db
    .from("circles")
    .select("id, title, description, tag, member_count, is_private, created_at")
    .eq("id", circleId)
    .maybeSingle();
  if (!existingCircle) return null;

  const { error: joinError } = await db
    .from("circle_memberships")
    .upsert(
      { circle_id: circleId, user_id: userId },
      { onConflict: "circle_id,user_id", ignoreDuplicates: true }
    );
  if (joinError) {
    throw new Error(joinError.message || "Unable to join circle.");
  }

  const { data: updatedCircle } = await db
    .from("circles")
    .select("id, title, description, tag, member_count, is_private, created_at")
    .eq("id", circleId)
    .single();
  const row = updatedCircle ?? existingCircle;

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    tag: row.tag,
    memberCount: row.member_count,
    isPrivate: row.is_private,
    createdAt: row.created_at,
    isJoined: true,
  };
}

export async function saveFeedbackRecord(
  input: CreateFeedbackInput & { userId?: string }
): Promise<FeedbackEntry> {
  if (!isSupabaseConfigured()) return createFeedbackEntry(input);
  const db = await getDbClient();
  const id = generateId("feedback");
  const { data, error } = await db
    .from("feedback_entries")
    .insert({
      id,
      user_id: input.userId ?? null,
      sender_name: input.senderName,
      sender_email: input.senderEmail,
      recipient_email: "adityaparmar.9995@gmail.com",
      category: input.category,
      rating: input.rating,
      message: input.message,
    })
    .select("id, sender_name, sender_email, recipient_email, category, rating, message, created_at")
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Unable to save feedback to Supabase.");
  }

  return {
    id: data.id,
    senderName: data.sender_name,
    senderEmail: data.sender_email,
    recipientEmail: data.recipient_email,
    category: data.category as FeedbackEntry["category"],
    rating: data.rating,
    message: data.message,
    createdAt: data.created_at,
  };
}

export async function recordAuthEventRecord(input: {
  eventType: "login" | "signup" | "demo";
  userName: string;
  userEmail: string;
  emailDispatched: boolean;
  deliveryNote: string;
}): Promise<AuthEvent> {
  if (!isSupabaseConfigured()) return recordAuthEvent(input);
  try {
    const db = await getDbClient();
    const id = generateId("auth");
    const notifyRecipient = process.env.OWNER_NOTIFY_EMAIL || OWNER_EMAIL;
    const { data, error } = await db
      .from("auth_events")
      .insert({
        id,
        event_type: input.eventType,
        user_name: input.userName,
        user_email: input.userEmail,
        notify_recipient: notifyRecipient,
        email_dispatched: input.emailDispatched,
        delivery_note: input.deliveryNote,
      })
      .select("id, event_type, user_name, user_email, notify_recipient, email_dispatched, delivery_note, created_at")
      .single();

    if (!error && data) {
      return {
        id: data.id,
        eventType: data.event_type as AuthEvent["eventType"],
        userName: data.user_name,
        userEmail: data.user_email,
        notifyRecipient: data.notify_recipient,
        emailDispatched: data.email_dispatched,
        deliveryNote: data.delivery_note,
        createdAt: data.created_at,
      };
    }
  } catch {
    // Non-blocking audit log
  }
  return recordAuthEvent(input);
}

let localJournalEntries: JournalEntryRecord[] = readJson(JOURNAL_FILE, []);

const DEFAULT_CIRCLE_POSTS: CirclePost[] = [
  {
    id: "cpost_seed_pune_exams",
    authorAlias: "QuietFox-19",
    topic: "Exam Stress",
    body: "End-sem prep in Pune feels relentless tonight, so I shrank my goal to finishing just one chapter and sleeping before 1 AM.",
    reactions: { hear_you: 7, strength: 5, relatable: 9 },
    myReactions: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  },
  {
    id: "cpost_seed_late_night",
    authorAlias: "NightOwl-42",
    topic: "Late-Night Overthinking",
    body: "Whenever 2 AM spirals start about placements, doing 60 seconds of slow exhales brings the noise down enough to rest.",
    reactions: { hear_you: 6, strength: 8, relatable: 11 },
    myReactions: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
  },
  {
    id: "cpost_seed_hostel_win",
    authorAlias: "CedarLeaf-08",
    topic: "Small Wins",
    body: "Actually went for an evening walk around campus without checking my phone once. Small win, huge relief.",
    reactions: { hear_you: 12, strength: 6, relatable: 7 },
    myReactions: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 320).toISOString(),
  },
];

let localCirclePosts: CirclePost[] = readJson(CIRCLE_POSTS_FILE, DEFAULT_CIRCLE_POSTS);

export async function fetchJournalEntries(userId: string): Promise<JournalEntryRecord[]> {
  if (!isSupabaseConfigured()) {
    return localJournalEntries
      .filter((e) => e.userId === userId)
      .map((e) => ({
        ...e,
        title: decryptAtRest(e.title),
        content: decryptAtRest(e.content),
        encryptedAtRest: true,
      }))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
  try {
    const db = await getDbClient();
    const { data, error } = await db
      .from("journal_entries")
      .select("id, user_id, title, content, ai_reflection, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error || !data) return [];
    return data.map((row) => ({
      id: row.id,
      userId: row.user_id,
      title: decryptAtRest(row.title),
      content: decryptAtRest(row.content),
      aiReflection: row.ai_reflection
        ? decryptJsonAtRest<JournalReflection>(row.ai_reflection)
        : null,
      encryptedAtRest: true,
      createdAt: row.created_at,
    }));
  } catch {
    return [];
  }
}

export async function saveJournalEntry(input: {
  userId: string;
  title: string;
  content: string;
}): Promise<JournalEntryRecord> {
  const encTitle = encryptAtRest(input.title);
  const encContent = encryptAtRest(input.content);

  if (!isSupabaseConfigured()) {
    const entry: JournalEntryRecord = {
      id: generateId("journal"),
      userId: input.userId,
      title: encTitle,
      content: encContent,
      aiReflection: null,
      encryptedAtRest: true,
      createdAt: new Date().toISOString(),
    };
    localJournalEntries = [entry, ...localJournalEntries];
    writeJson(JOURNAL_FILE, localJournalEntries);
    return {
      ...entry,
      title: input.title,
      content: input.content,
    };
  }
  const db = await getDbClient();
  const id = generateId("journal");
  const { data, error } = await db
    .from("journal_entries")
    .insert({
      id,
      user_id: input.userId,
      title: encTitle,
      content: encContent,
    })
    .select("id, user_id, title, content, ai_reflection, created_at")
    .single();
  if (error || !data) {
    throw new Error(error?.message || "Unable to save journal entry.");
  }
  return {
    id: data.id,
    userId: data.user_id,
    title: decryptAtRest(data.title),
    content: decryptAtRest(data.content),
    aiReflection: null,
    encryptedAtRest: true,
    createdAt: data.created_at,
  };
}

export async function saveJournalReflection(
  entryId: string,
  userId: string,
  reflection: JournalReflection
): Promise<JournalReflection> {
  const encryptedReflection = encryptJsonAtRest(reflection);
  if (!isSupabaseConfigured()) {
    localJournalEntries = localJournalEntries.map((item) =>
      item.id === entryId && item.userId === userId
        ? { ...item, aiReflection: reflection }
        : item
    );
    writeJson(JOURNAL_FILE, localJournalEntries);
    return reflection;
  }

  const db = await getDbClient();
  const { data, error } = await db
    .from("journal_entries")
    .update({ ai_reflection: encryptedReflection })
    .eq("id", entryId)
    .eq("user_id", userId)
    .select("id")
    .maybeSingle();
  if (error || !data) {
    throw new Error(error?.message || "Could not store AI reflection.");
  }
  return reflection;
}

export async function fetchJournalEntryById(
  entryId: string,
  userId: string
): Promise<JournalEntryRecord | null> {
  if (!isSupabaseConfigured()) {
    const found = localJournalEntries.find((e) => e.id === entryId && e.userId === userId);
    if (!found) return null;
    return {
      ...found,
      title: decryptAtRest(found.title),
      content: decryptAtRest(found.content),
      encryptedAtRest: true,
    };
  }
  const db = await getDbClient();
  const { data, error } = await db
    .from("journal_entries")
    .select("id, user_id, title, content, ai_reflection, created_at")
    .eq("id", entryId)
    .eq("user_id", userId)
    .maybeSingle();
  if (error || !data) return null;
  return {
    id: data.id,
    userId: data.user_id,
    title: decryptAtRest(data.title),
    content: decryptAtRest(data.content),
    aiReflection: data.ai_reflection
      ? decryptJsonAtRest<JournalReflection>(data.ai_reflection)
      : null,
    encryptedAtRest: true,
    createdAt: data.created_at,
  };
}

export async function fetchCirclePosts(userId?: string): Promise<CirclePost[]> {
  if (!isSupabaseConfigured()) return localCirclePosts;
  try {
    const db = await getDbClient();
    const { data: rows, error } = await db
      .from("circle_posts")
      .select("id, author_alias, topic, body, hear_you_count, strength_count, relatable_count, created_at")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error || !rows) return localCirclePosts;

    const myMap = new Map<string, CircleReactionType[]>();
    if (userId) {
      const { data: reacts } = await db
        .from("circle_post_reactions")
        .select("post_id, reaction")
        .eq("user_id", userId);
      if (reacts) {
        for (const r of reacts) {
          const list = myMap.get(r.post_id) ?? [];
          list.push(r.reaction as CircleReactionType);
          myMap.set(r.post_id, list);
        }
      }
    }

    return rows.map((row) => ({
      id: row.id,
      authorAlias: row.author_alias,
      topic: row.topic as CirclePostTopic,
      body: row.body,
      reactions: {
        hear_you: row.hear_you_count ?? 0,
        strength: row.strength_count ?? 0,
        relatable: row.relatable_count ?? 0,
      },
      myReactions: myMap.get(row.id) ?? [],
      createdAt: row.created_at,
    }));
  } catch {
    return localCirclePosts;
  }
}

export async function createCirclePostRecord(input: {
  userId: string;
  authorAlias: string;
  topic: CirclePostTopic;
  body: string;
}): Promise<CirclePost> {
  if (!isSupabaseConfigured()) {
    const post: CirclePost = {
      id: generateId("cpost"),
      authorAlias: input.authorAlias,
      topic: input.topic,
      body: input.body,
      reactions: { hear_you: 0, strength: 0, relatable: 0 },
      myReactions: [],
      createdAt: new Date().toISOString(),
    };
    localCirclePosts = [post, ...localCirclePosts];
    writeJson(CIRCLE_POSTS_FILE, localCirclePosts);
    return post;
  }
  const db = await getDbClient();
  const id = generateId("cpost");
  const { data, error } = await db
    .from("circle_posts")
    .insert({
      id,
      user_id: input.userId,
      author_alias: input.authorAlias,
      topic: input.topic,
      body: input.body,
    })
    .select("id, author_alias, topic, body, hear_you_count, strength_count, relatable_count, created_at")
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Could not post reflection.");
  }

  return {
    id: data.id,
    authorAlias: data.author_alias,
    topic: data.topic as CirclePostTopic,
    body: data.body,
    reactions: {
      hear_you: data.hear_you_count ?? 0,
      strength: data.strength_count ?? 0,
      relatable: data.relatable_count ?? 0,
    },
    myReactions: [],
    createdAt: data.created_at,
  };
}

export async function toggleCirclePostReactionRecord(
  postId: string,
  userId: string,
  reaction: CircleReactionType
): Promise<CirclePost | null> {
  if (!isSupabaseConfigured()) {
    const idx = localCirclePosts.findIndex((p) => p.id === postId);
    if (idx < 0) return null;
    const post = localCirclePosts[idx];
    const has = post.myReactions.includes(reaction);
    const nextMy = has
      ? post.myReactions.filter((r) => r !== reaction)
      : [...post.myReactions, reaction];
    const nextPost: CirclePost = {
      ...post,
      reactions: {
        ...post.reactions,
        [reaction]: Math.max(0, post.reactions[reaction] + (has ? -1 : 1)),
      },
      myReactions: nextMy,
    };
    localCirclePosts[idx] = nextPost;
    writeJson(CIRCLE_POSTS_FILE, localCirclePosts);
    return nextPost;
  }

  const db = await getDbClient();
  const { data: existing } = await db
    .from("circle_post_reactions")
    .select("post_id")
    .eq("post_id", postId)
    .eq("user_id", userId)
    .eq("reaction", reaction)
    .maybeSingle();

  if (existing) {
    await db
      .from("circle_post_reactions")
      .delete()
      .eq("post_id", postId)
      .eq("user_id", userId)
      .eq("reaction", reaction);
  } else {
    const { error: insertErr } = await db
      .from("circle_post_reactions")
      .insert({ post_id: postId, user_id: userId, reaction });
    if (insertErr) throw new Error(insertErr.message);
  }

  const { data: postRow } = await db
    .from("circle_posts")
    .select("id, author_alias, topic, body, hear_you_count, strength_count, relatable_count, created_at")
    .eq("id", postId)
    .maybeSingle();
  if (!postRow) return null;

  const { data: reacts } = await db
    .from("circle_post_reactions")
    .select("reaction")
    .eq("post_id", postId)
    .eq("user_id", userId);

  return {
    id: postRow.id,
    authorAlias: postRow.author_alias,
    topic: postRow.topic as CirclePostTopic,
    body: postRow.body,
    reactions: {
      hear_you: postRow.hear_you_count ?? 0,
      strength: postRow.strength_count ?? 0,
      relatable: postRow.relatable_count ?? 0,
    },
    myReactions: (reacts ?? []).map((r) => r.reaction as CircleReactionType),
    createdAt: postRow.created_at,
  };
}

export async function deleteUserJournalEntries(userId: string): Promise<number> {
  if (!isSupabaseConfigured()) {
    const prev = localJournalEntries.length;
    localJournalEntries = localJournalEntries.filter((e) => e.userId !== userId);
    writeJson(JOURNAL_FILE, localJournalEntries);
    return prev - localJournalEntries.length;
  }
  const db = await getDbClient();
  const { data, error } = await db
    .from("journal_entries")
    .delete()
    .eq("user_id", userId)
    .select("id");
  if (error) throw new Error(error.message);
  return data?.length ?? 0;
}

export async function fetchUserFeedbackEntries(userId: string, senderEmail?: string): Promise<FeedbackEntry[]> {
  if (!isSupabaseConfigured()) {
    return getFeedbackEntries().filter((e) => !senderEmail || e.senderEmail === senderEmail);
  }
  try {
    const db = await getDbClient();
    const { data, error } = await db
      .from("feedback_entries")
      .select("id, sender_name, sender_email, recipient_email, category, rating, message, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error || !data) return [];
    return data.map((row) => ({
      id: row.id,
      senderName: row.sender_name,
      senderEmail: row.sender_email,
      recipientEmail: row.recipient_email,
      category: row.category as FeedbackEntry["category"],
      rating: row.rating,
      message: row.message,
      createdAt: row.created_at,
    }));
  } catch {
    return [];
  }
}

export async function fetchAuthEvents(): Promise<AuthEvent[]> {
  if (!isSupabaseConfigured()) return getAuthEvents();
  try {
    const db = await createSupabaseServerClient();
    const { data, error } = await db
      .from("auth_events")
      .select("id, event_type, user_name, user_email, notify_recipient, email_dispatched, delivery_note, created_at")
      .order("created_at", { ascending: false })
      .limit(40);
    if (error || !data) return getAuthEvents();
    return data.map((row) => ({
      id: row.id,
      eventType: row.event_type as AuthEvent["eventType"],
      userName: row.user_name,
      userEmail: row.user_email,
      notifyRecipient: row.notify_recipient,
      emailDispatched: row.email_dispatched,
      deliveryNote: row.delivery_note,
      createdAt: row.created_at,
    }));
  } catch {
    return getAuthEvents();
  }
}

export async function fetchStoreStats() {
  if (!isSupabaseConfigured()) {
    return { ...getStoreStats(), backend: "local-json" as const };
  }
  try {
    const db = await getDbClient();
    const { count: circlesCount } = await db
      .from("circles")
      .select("id", { count: "exact", head: true });
    return {
      checkIns: 0,
      circles: circlesCount ?? circles.length,
      feedbackCount: 0,
      lastUpdated: new Date().toISOString(),
      backend: "supabase" as const,
    };
  } catch {
    return { ...getStoreStats(), backend: "supabase-partial" as const };
  }
}

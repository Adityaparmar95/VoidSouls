import { z } from "zod";

export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  institutionalEmail: z.string().email(),
  alias: z.string().optional(),
  avatarUrl: z.string().url().optional(),
  institutionId: z.string().uuid(),
  role: z.enum(["student", "peer_lead", "counsellor", "admin"]),
  isVerified: z.boolean().default(false),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type User = z.infer<typeof UserSchema>;

export const MoodDescriptorSchema = z.enum([
  "grounded",
  "hopeful",
  "calm",
  "restless",
  "drained",
  "overwhelmed",
]);

export type MoodDescriptor = z.infer<typeof MoodDescriptorSchema>;

export const ContextTagSchema = z.enum([
  "Sleep",
  "Academics",
  "Social",
  "Finances",
  "Health",
  "Family",
  "Work",
  "Creativity",
  "Movement",
  "Nature",
]);

export type ContextTag = z.infer<typeof ContextTagSchema>;

export const MoodCheckInSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  mood: MoodDescriptorSchema,
  energy: z.number().min(1).max(5),
  context: z.array(ContextTagSchema).default([]),
  note: z.string().optional(),
  createdAt: z.string().datetime(),
});

export type MoodCheckIn = z.infer<typeof MoodCheckInSchema>;

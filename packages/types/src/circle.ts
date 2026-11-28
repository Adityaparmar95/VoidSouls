import { z } from "zod";

export const CircleSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(100),
  description: z.string().max(500),
  topic: z.string(),
  isStudentLed: z.boolean().default(true),
  memberCount: z.number().int().nonnegative().default(0),
  isPrivate: z.boolean().default(false),
  institutionId: z.string().uuid(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Circle = z.infer<typeof CircleSchema>;

export const CircleMembershipSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  circleId: z.string().uuid(),
  role: z.enum(["member", "moderator", "lead"]).default("member"),
  joinedAt: z.string().datetime(),
});

export type CircleMembership = z.infer<typeof CircleMembershipSchema>;

export const PostSchema = z.object({
  id: z.string().uuid(),
  circleId: z.string().uuid(),
  authorId: z.string().uuid(),
  authorAlias: z.string().optional(),
  content: z.string().min(1).max(2000),
  isPseudonymous: z.boolean().default(true),
  moderationStatus: z.enum(["pending", "approved", "flagged", "removed"]).default("pending"),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Post = z.infer<typeof PostSchema>;

import { z } from "zod";

export const ReflectionSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  title: z.string().optional(),
  content: z.string().min(1).max(5000),
  moodTags: z.array(z.string()).default([]),
  isEncrypted: z.boolean().default(true),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Reflection = z.infer<typeof ReflectionSchema>;

export const ConsentShareSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  counsellorId: z.string().uuid(),
  bookingId: z.string().uuid(),
  moodCheckIns: z.array(z.string().uuid()),
  reflections: z.array(z.string().uuid()),
  expiresAt: z.string().datetime(),
  createdAt: z.string().datetime(),
  revokedAt: z.string().datetime().optional(),
});

export type ConsentShare = z.infer<typeof ConsentShareSchema>;

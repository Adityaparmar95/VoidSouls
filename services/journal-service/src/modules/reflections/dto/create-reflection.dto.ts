import { z } from "zod";

export const CreateReflectionSchema = z.object({
  userId: z.string().uuid(),
  title: z.string().optional(),
  content: z.string().min(1).max(5000),
  moodTags: z.array(z.string()).default([]),
  isEncrypted: z.boolean().default(true),
});

export type CreateReflectionDto = z.infer<typeof CreateReflectionSchema>;

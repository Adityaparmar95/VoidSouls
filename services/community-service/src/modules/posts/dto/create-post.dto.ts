import { z } from "zod";

export const CreatePostSchema = z.object({
  circleId: z.string().uuid(),
  authorId: z.string().uuid().optional(),
  authorAlias: z.string().max(100).optional(),
  content: z.string().min(1).max(2000),
  isPseudonymous: z.boolean().default(true),
});

export type CreatePostDto = z.infer<typeof CreatePostSchema>;

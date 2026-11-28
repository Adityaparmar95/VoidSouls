import { z } from "zod";

export const CreateCircleSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  topic: z.string().min(1),
  isStudentLed: z.boolean().default(true),
  isPrivate: z.boolean().default(false),
  institutionId: z.string().uuid(),
});

export type CreateCircleDto = z.infer<typeof CreateCircleSchema>;

export const JoinCircleSchema = z.object({
  circleId: z.string().uuid(),
  userId: z.string().uuid(),
});

export type JoinCircleDto = z.infer<typeof JoinCircleSchema>;

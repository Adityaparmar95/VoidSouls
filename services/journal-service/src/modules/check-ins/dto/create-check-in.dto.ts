import { z } from "zod";

export const CreateCheckInSchema = z.object({
  userId: z.string().uuid(),
  mood: z.enum([
    "grounded",
    "hopeful",
    "calm",
    "restless",
    "drained",
    "overwhelmed",
  ]),
  energy: z.number().min(1).max(5),
  context: z.array(z.string()).default([]),
  note: z.string().optional(),
});

export type CreateCheckInDto = z.infer<typeof CreateCheckInSchema>;

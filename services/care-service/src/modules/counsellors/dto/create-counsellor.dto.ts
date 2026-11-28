import { z } from "zod";

export const CreateCounsellorSchema = z.object({
  userId: z.string().uuid(),
  name: z.string().min(1),
  title: z.string().min(1),
  specialties: z.array(z.string()).default([]),
  bio: z.string().optional(),
  isAvailable: z.boolean().default(true),
  institutionId: z.string().uuid(),
});

export type CreateCounsellorDto = z.infer<typeof CreateCounsellorSchema>;

import { z } from "zod";

export const CreateBookingSchema = z.object({
  studentId: z.string().uuid(),
  counsellorId: z.string().uuid(),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime(),
  consentShareId: z.string().uuid().optional(),
  notes: z.string().optional(),
});

export type CreateBookingDto = z.infer<typeof CreateBookingSchema>;

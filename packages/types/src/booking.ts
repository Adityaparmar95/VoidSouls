import { z } from "zod";

export const CounsellorSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  name: z.string(),
  title: z.string(),
  specialties: z.array(z.string()),
  bio: z.string().optional(),
  isAvailable: z.boolean().default(true),
  institutionId: z.string().uuid(),
  createdAt: z.string().datetime(),
});

export type Counsellor = z.infer<typeof CounsellorSchema>;

export const BookingSchema = z.object({
  id: z.string().uuid(),
  studentId: z.string().uuid(),
  counsellorId: z.string().uuid(),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime(),
  status: z.enum(["pending", "confirmed", "cancelled", "completed", "no-show"]).default("pending"),
  consentShareId: z.string().uuid().optional(),
  notes: z.string().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Booking = z.infer<typeof BookingSchema>;

export const AvailabilitySlotSchema = z.object({
  counsellorId: z.string().uuid(),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime(),
  isBooked: z.boolean().default(false),
});

export type AvailabilitySlot = z.infer<typeof AvailabilitySlotSchema>;

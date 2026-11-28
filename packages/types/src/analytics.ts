import { z } from "zod";

export const CampusTrendSchema = z.object({
  institutionId: z.string().uuid(),
  metric: z.string(),
  value: z.number(),
  cohortSize: z.number().int().nonnegative(),
  period: z.string(),
  anonymized: z.boolean().default(true),
  kAnonymityLevel: z.number().int().nonnegative().default(25),
  createdAt: z.string().datetime(),
});

export type CampusTrend = z.infer<typeof CampusTrendSchema>;

export const InstitutionalDashboardSchema = z.object({
  institutionId: z.string().uuid(),
  totalStudents: z.number().int().nonnegative(),
  activeCheckIns: z.number().int().nonnegative(),
  avgMoodScore: z.number().min(1).max(5).optional(),
  topTriggers: z.array(z.string()),
  crisisAlerts: z.number().int().nonnegative(),
  bookingsThisWeek: z.number().int().nonnegative(),
  noShowRate: z.number().min(0).max(100),
  generatedAt: z.string().datetime(),
});

export type InstitutionalDashboard = z.infer<typeof InstitutionalDashboardSchema>;

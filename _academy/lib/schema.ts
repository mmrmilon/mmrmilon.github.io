import { z } from "zod";
const mark = z.number().min(0).max(100);
export const progress = z.strictObject({
  version: z.literal(1),
  lastWeek: z.number().int().min(0).max(15).optional(),
  theme: z.enum(["dark", "light"]),
  grades: z.array(mark).length(6),
  weeks: z
    .array(
      z.strictObject({
        done: z.array(z.boolean()).length(5),
        score: mark,
        hours: z.number().min(0).max(999),
        skill: z.number().int().min(0).max(4),
        notes: z
          .string()
          .max(10000)
          .refine((s) => !s.includes("\0")),
      }),
    )
    .length(16),
});
export const change = z.strictObject({
  owner: z.uuid(),
  revision: z.number().int().nonnegative(),
  progress,
});

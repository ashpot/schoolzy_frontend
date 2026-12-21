import { z } from "zod";

export const checkResultSchema = z.object({
  term: z.string().min(1, "Select a term"),
});

export type CheckResultValues = z.infer<typeof checkResultSchema>;
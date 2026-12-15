import { z } from "zod";

// The live plan form schema is in schemas/plans.ts. Only Change Plan lives here now.
export const changePlanSchema = z.object({
  plan: z.string().min(1, "Select a plan"),
});
export type ChangePlanValues = z.infer<typeof changePlanSchema>;
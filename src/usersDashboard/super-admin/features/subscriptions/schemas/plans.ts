import { z } from "zod";

const limit = z
  .string()
  .trim()
  .regex(/^$|^[1-9]\d{0,8}$/, "Whole number above 0, or leave blank for unlimited");

export const planFormSchema = z.object({
  name: z.string().trim().min(2, "Plan name is required").max(40, "Name is too long"),
  price: z.string().trim().regex(/^\d{1,9}(\.\d{1,2})?$/, "Enter an amount like 25000 or 25000.50"),
  studentsLimit: limit,
  staffLimit: limit,
  features: z.array(z.string()),
  active: z.boolean(),
});

export type PlanFormValues = z.infer<typeof planFormSchema>;
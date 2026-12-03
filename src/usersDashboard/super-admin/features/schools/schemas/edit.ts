import { z } from "zod";

// Every field is optional text: only the fields the user changes are sent (see buildUpdatePayload).
export const editSchoolSchema = z.object({
  name: z.string().trim().min(2, "School name is required").max(120, "Name is too long"),
  code: z.string().trim().regex(/^$|^[A-Za-z0-9-]{3,12}$/, "3 to 12 letters, numbers or hyphens"),
  capacity: z.string().trim().regex(/^$|^[1-9]\d{0,5}$/, "Whole number, 1 or more"),
  email: z.string().trim().email("Enter a valid email address").or(z.literal("")),
  phone: z.string().trim().regex(/^$|^\+?[0-9\s-]{7,20}$/, "Enter a valid phone number"),
  address: z.string().trim().max(200, "Address is too long"),
  city: z.string().trim().max(80, "City is too long"),
  state: z.string().trim().max(80, "State is too long"),
  motto: z.string().trim().max(150, "Motto is too long"),
  description: z.string().trim().max(500, "Keep it under 500 characters"),
});

export type EditSchoolValues = z.infer<typeof editSchoolSchema>;
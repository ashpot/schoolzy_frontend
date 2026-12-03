import type { EditSchoolValues } from "../schemas/edit";
import type { UpdateSchoolPayload } from "../types/actions";

type EditApiKey = Exclude<keyof UpdateSchoolPayload, "subscription_plan">;
type Dirty = Partial<Record<keyof EditSchoolValues, boolean | undefined>>;

const API_KEY: Record<keyof EditSchoolValues, EditApiKey> = {
  name: "name",
  code: "school_code",
  capacity: "expected_student_capacity",
  email: "email",
  phone: "phone",
  address: "address",
  city: "city",
  state: "state",
  motto: "motto",
  description: "description",
};

// Sends only the fields the user changed (the API treats PATCH as a true partial update).
export function buildUpdatePayload(
  values: EditSchoolValues,
  dirty: Dirty
): Partial<Record<EditApiKey, string>> {
  const out: Partial<Record<EditApiKey, string>> = {};
  (Object.keys(API_KEY) as (keyof EditSchoolValues)[]).forEach((k) => {
    if (dirty[k]) out[API_KEY[k]] = values[k].trim();
  });
  return out;
}
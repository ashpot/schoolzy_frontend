import type { CreateSchoolValues } from "../schemas";
import { planIdFor } from "./planIds";

// Keys verified with a real probe (POST platform/schools/create/ returned 201).
// trialMode, startDate, renewalDate and maxTeachers are NOT sent: the API has no field for them.
export function buildSchoolFormData(v: CreateSchoolValues): FormData {
  const planId = planIdFor(v.plan);
  if (planId === null) {
    // TODO: remove once the backend dev confirms the Premium plan id (see planIds.ts)
    throw new Error(`The ${v.plan} plan can't be assigned yet. Choose Basic or Standard.`);
  }

  const fd = new FormData();
  const set = (key: string, value: string | number) => {
    if (value !== "") fd.append(key, String(value));
  };

  set("school_name", v.name.trim());
  set("school_code", v.code.trim());
  set("school_email", v.email.trim());
  set("school_phone", v.phone.trim());
  set("school_website", v.website.trim());
  set("address", v.address.trim());
  set("city", v.city.trim());
  set("state", v.state.trim());
  set("country", v.country);
  set("expected_student_capacity", v.maxStudents);
  // TODO: logo is untested against the real API (field name from the docs: school_logo)
  if (v.logo) fd.append("school_logo", v.logo, v.logo.name);

  set("admin_first_name", v.firstName.trim());
  set("admin_last_name", v.lastName.trim());
  set("admin_email", v.adminEmail.trim());
  set("admin_phone", v.adminPhone.trim());
  set("username", v.username.trim());
  set("password", v.temporaryPassword); // never trimmed

  set("subscription_plan", planId);
  return fd;
}
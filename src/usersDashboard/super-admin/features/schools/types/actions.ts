import type { ApiSchool } from "./index";

export interface ApiSuspendResponse {
  success: boolean;
  message: string;
  data: {
    tenant_uuid: string;
    name: string;
    status: string; // "SUSPENDED"
    suspended_at: string; // ISO datetime
  };
}

// Verified with probes: 201
export interface ApiCreateSchoolResponse {
  success: boolean;
  message: string;
  data: {
    school: ApiSchool;
    tenant_domain: string; // built from the school NAME, not the code
    is_trial: boolean;
    admin: { first_name: string; last_name: string; email: string; username: string };
  };
}

// Verified with probes: 200. Returns the list-row shape, so invalidate instead of patching.
export interface ApiUpdateSchoolResponse {
  success: boolean;
  message: string;
  data: ApiSchool;
}

// Verified with probes: 200. A wrong confirm_name returns 400 with { success: false, message }.
export interface ApiDeleteSchoolResponse {
  success: boolean;
  message: string;
}

// PATCH is a true partial update (verified), so every field is optional.
export interface UpdateSchoolPayload {
  name?: string;
  school_code?: string;
  motto?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  email?: string;
  phone?: string;
  description?: string;
  expected_student_capacity?: string; // a string was accepted
  subscription_plan?: number; // plan id
}

export interface CreatedSchoolResult {
  name: string;
  code: string | null;
  domain: string;
  adminEmail: string;
  adminUsername: string;
}
import { API_BASE_URL } from "@/shared/config/api";
import { SCHOOLS_ENDPOINTS } from "@/usersDashboard/super-admin/features/schools/api";

export interface ProbeCtx {
  tenantUuid: string;
  schoolName: string;
  schoolCode: string;
  stamp: string; // unique per page session so created records never collide
  userId: string; // raw user id (repeats across schools, so always paired with tenantUuid)
  sessionUuid: string; // captured from login-as
  planId: string; // captured from plans-create
}

export interface Probe {
  id: string;
  title: string;
  group: "school" | "user" | "plan";
  method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  needsSchool: boolean;
  needsUser?: boolean;
  needsSession?: boolean;
  needsPlan?: boolean;
  destructive: boolean;
  form?: boolean; // send body as multipart FormData
  note: string;
  url: (ctx: ProbeCtx) => string;
  body?: (ctx: ProbeCtx) => Record<string, unknown>;
}

const USERS = `${API_BASE_URL}/platform/users/`;
const PLANS = `${API_BASE_URL}/platform/plans/`;
const userUrl = (c: ProbeCtx, tail = "") => `${USERS}${c.tenantUuid}/${c.userId}/${tail}`;

const createFields = (ctx: ProbeCtx) => ({
  school_name: `Probe School ${ctx.stamp}`,
  school_code: `probe${ctx.stamp}`,
  school_email: `info${ctx.stamp}@example.com`,
  school_phone: "08012345678",
  school_website: "https://example.com",
  address: "12 School Road",
  city: "Aba",
  state: "Abia",
  country: "Nigeria",
  expected_student_capacity: "100",
  admin_first_name: "Probe",
  admin_last_name: "Admin",
  admin_email: `admin${ctx.stamp}@example.com`,
  admin_phone: "08098765432",
  username: `probeadmin${ctx.stamp}`,
  password: "Password123!",
  subscription_plan: "2",
});

const planFields = (ctx: ProbeCtx) => ({
  name: `Probe Plan ${ctx.stamp}`,
  price: "1000.00",
  is_active: true,
  features: {
    students: { enabled: true, limit: 50 },
    staff: { enabled: true, limit: null },
    attendance: { enabled: true },
    results: { enabled: true },
  },
});

// Keep suspend-school FIRST: the probe page reads PROBES[0].
// Suggested order: user-profile, user-profile-missing, user-login-as-no-reason, user-login-as,
// user-impersonation-end, user-reset-password, confirm-password-reset-bad, user-deactivate,
// user-activate, user-delete (last), then plans-overview, plans-create, plans-create-duplicate,
// plans-edit, plans-deactivate.
export const PROBES: Probe[] = [
  {
    id: "suspend-school",
    title: "Suspend School",
    group: "school",
    method: "POST",
    needsSchool: true,
    destructive: true,
    note: "Needs tenant_uuid from GET /platform/schools/overview/.",
    url: (ctx) => SCHOOLS_ENDPOINTS.SUSPEND(ctx.tenantUuid),
  },

  /* ───────────── 4.x Users (pick the school, then type the user id) ───────────── */
  {
    id: "user-profile",
    title: "4.2 View user profile",
    group: "user",
    method: "GET",
    needsSchool: true,
    needsUser: true,
    destructive: false,
    note: "Read-only. Compare the fields with the list rows (this one has role, photo, school_plan, last_login).",
    url: (c) => userUrl(c),
  },
  {
    id: "user-profile-missing",
    title: "4.2 View user profile (id 999999)",
    group: "user",
    method: "GET",
    needsSchool: true,
    destructive: false,
    note: "Captures the not-found status and error shape. The user id box is ignored.",
    url: (c) => `${USERS}${c.tenantUuid}/999999/`,
  },
  {
    id: "user-login-as-no-reason",
    title: "4.3 Login as (empty body)",
    group: "user",
    method: "POST",
    needsSchool: true,
    needsUser: true,
    destructive: false,
    note: "Is reason required? Expect 400. If it returns 2xx, a session was created: end it with the session probe.",
    url: (c) => userUrl(c, "login-as/"),
    body: () => ({}),
  },
  {
    id: "user-login-as",
    title: "4.3 Login as (with reason)",
    group: "user",
    method: "POST",
    needsSchool: true,
    needsUser: true,
    destructive: true,
    note: "Creates an audited session. The session_uuid is captured automatically. Does not use the token.",
    url: (c) => userUrl(c, "login-as/"),
    body: () => ({ reason: "Endpoint probe: checking the impersonation response shape." }),
  },
  {
    id: "user-impersonation-end",
    title: "4.3 End impersonation session",
    group: "user",
    method: "POST",
    needsSchool: false,
    needsSession: true,
    destructive: false,
    note: "Uses the session_uuid captured from login-as, with the normal platform token.",
    url: (c) => `${USERS}impersonation/${c.sessionUuid}/end/`,
  },
  {
    id: "user-reset-password",
    title: "4.4 Reset password",
    group: "user",
    method: "POST",
    needsSchool: true,
    needsUser: true,
    destructive: true,
    note: "Tries to email a reset link. A user without an email should return 400.",
    url: (c) => userUrl(c, "reset-password/"),
  },
  {
    id: "confirm-password-reset-bad",
    title: "4.4 Confirm password reset (fake token)",
    group: "user",
    method: "POST",
    needsSchool: true,
    destructive: false,
    note: "Fake uid and token. Captures the rejection shape only. Cannot change anything.",
    url: () => `${USERS}confirm-password-reset/`,
    body: (c) => ({
      tenant_uuid: c.tenantUuid,
      uid: "fake-uid",
      token: "fake-token",
      new_password: "NewStrongPassword123!",
    }),
  },
  {
    id: "user-deactivate",
    title: "4.5 Deactivate user",
    group: "user",
    method: "POST",
    needsSchool: true,
    needsUser: true,
    destructive: true,
    note: "Check stateAfter: is_active should be false. Also watch is_locked and status.",
    url: (c) => userUrl(c, "deactivate/"),
  },
  {
    id: "user-activate",
    title: "4.6 Activate user",
    group: "user",
    method: "POST",
    needsSchool: true,
    needsUser: true,
    destructive: true,
    note: "Check stateAfter: is_active should be true. A locked user shows whether is_locked changes.",
    url: (c) => userUrl(c, "activate/"),
  },
  {
    id: "user-delete",
    title: "4.7 Delete user (run last)",
    group: "user",
    method: "DELETE",
    needsSchool: true,
    needsUser: true,
    destructive: true,
    note: "PERMANENT? The doc's message says 'deactivated'. stateAfter shows whether the profile is gone (404) or only inactive.",
    url: (c) => userUrl(c, "delete/"),
  },

  /* ───────────── 5.x Plans (edit/deactivate only on the plan created here) ───────────── */
  {
    id: "plans-overview",
    title: "5.1 Plans overview",
    group: "plan",
    method: "GET",
    needsSchool: false,
    destructive: false,
    note: "Read-only. Note summary keys, feature keys per plan and whether inactive plans are listed.",
    url: () => PLANS,
  },
  {
    id: "plans-create",
    title: "5.2 Create plan (probe plan)",
    group: "plan",
    method: "POST",
    needsSchool: false,
    destructive: false,
    note: "Creates 'Probe Plan <stamp>'. The new plan id is captured and filled in below.",
    url: () => PLANS,
    body: planFields,
  },
  {
    id: "plans-create-duplicate",
    title: "5.2 Create plan (duplicate name)",
    group: "plan",
    method: "POST",
    needsSchool: false,
    destructive: false,
    note: "Run after plans-create. Same name, so it should fail. Captures the conflict status and shape.",
    url: () => PLANS,
    body: planFields,
  },
  {
    id: "plans-edit",
    title: "5.3 Edit plan (PUT, probe plan only)",
    group: "plan",
    method: "PUT",
    needsSchool: false,
    needsPlan: true,
    destructive: false,
    note: "PUT with fewer features than the plan has. Check whether omitted features are removed and is_active is kept.",
    url: (c) => `${PLANS}${c.planId}/`,
    body: (c) => ({
      name: `Probe Plan ${c.stamp} Edited`,
      price: "2000.00",
      features: { students: { enabled: true, limit: 75 }, attendance: { enabled: true } },
    }),
  },
  {
    id: "plans-deactivate",
    title: "5.4 Deactivate plan (probe plan only)",
    group: "plan",
    method: "PATCH",
    needsSchool: false,
    needsPlan: true,
    destructive: false,
    note: "Does the plan stay in the overview list afterwards? Does schools_currently_using matter?",
    url: (c) => `${PLANS}${c.planId}/`,
    body: () => ({ is_active: false }),
  },

  /* ───────────── Schools (kept until the live create/update/delete tests pass) ───────────── */
  {
    id: "create-school",
    title: "Create School (probe school, no logo)",
    group: "school",
    method: "POST",
    needsSchool: false,
    destructive: false,
    form: true,
    note: "Creates a REAL school named 'Probe School <stamp>'.",
    url: () => SCHOOLS_ENDPOINTS.CREATE,
    body: createFields,
  },
  {
    id: "update-school",
    title: "Update School (full documented payload)",
    group: "school",
    method: "PATCH",
    needsSchool: true,
    destructive: true,
    note: "Use the probe school only.",
    url: (ctx) => SCHOOLS_ENDPOINTS.DETAIL(ctx.tenantUuid),
    body: (ctx) => ({
      name: `Probe School ${ctx.stamp} Updated`,
      school_code: `probeu${ctx.stamp}`,
      motto: "Probe motto",
      subscription_plan: 3,
    }),
  },
  {
    id: "delete-school",
    title: "Delete School (confirm_name = school name)",
    group: "school",
    method: "DELETE",
    needsSchool: true,
    destructive: true,
    note: "PERMANENT. Probe school only.",
    url: (ctx) => SCHOOLS_ENDPOINTS.DETAIL(ctx.tenantUuid),
    body: (ctx) => ({ confirm_name: ctx.schoolName }),
  },
];
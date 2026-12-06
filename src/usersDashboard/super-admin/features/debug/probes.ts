import { API_BASE_URL } from "@/shared/config/api";
import { SCHOOLS_ENDPOINTS } from "@/usersDashboard/super-admin/features/schools/api";

export interface ProbeCtx {
  tenantUuid: string;
  schoolName: string;
  schoolCode: string;
  stamp: string; // unique per page session so created schools never collide
}

export interface Probe {
  id: string;
  title: string;
  method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  needsSchool: boolean;
  destructive: boolean;
  form?: boolean; // send body as multipart FormData
  note: string;
  url: (ctx: ProbeCtx) => string;
  body?: (ctx: ProbeCtx) => Record<string, unknown>;
}

const USERS = `${API_BASE_URL}/platform/users/`;
const users = (query: string) => `${USERS}?${query}`;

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

// One entry per endpoint we integrate. Delete the entry once it is wired.
// Keep suspend-school FIRST: the probe page reads PROBES[0].
export const PROBES: Probe[] = [
  {
    id: "suspend-school",
    title: "Suspend School",
    method: "POST",
    needsSchool: true,
    destructive: true,
    note: "Needs tenant_uuid from GET /platform/schools/overview/. No reactivate endpoint is documented.",
    url: (ctx) => SCHOOLS_ENDPOINTS.SUSPEND(ctx.tenantUuid),
  },

  /* ───────────── Users round 2 (read-only). Teachers: 18 total, 2 in Sample Academy, the rest in etihad academy ───────────── */
  {
    id: "users-teachers-school",
    title: "Users: teachers filtered by the picked school",
    method: "GET",
    needsSchool: true,
    destructive: false,
    note: "Pick Sample Academy. Expect count 2. If count is 18, school= is ignored. Check whether summary stays global.",
    url: (ctx) => users(`role=teachers&school=${ctx.tenantUuid}&page=1&page_size=20`),
  },
  {
    id: "users-teachers-status-active",
    title: "Users: teachers status=Active",
    method: "GET",
    needsSchool: false,
    destructive: false,
    note: "Alone. Expect 14 if it follows is_active; 18 if it follows the status field (all rows say Active).",
    url: () => users("role=teachers&status=Active&page=1&page_size=20"),
  },
  {
    id: "users-teachers-status-locked",
    title: "Users: teachers status=Locked",
    method: "GET",
    needsSchool: false,
    destructive: false,
    note: "Expect 4 if Locked maps to is_locked. 0 means it only reads the status field.",
    url: () => users("role=teachers&status=Locked&page=1&page_size=20"),
  },
  {
    id: "users-teachers-city",
    title: "Users: teachers city=Aba (alone)",
    method: "GET",
    needsSchool: false,
    destructive: false,
    note: "3 teachers have city Aba. 0 results would mean city matches the school's city, not the user's.",
    url: () => users("role=teachers&city=Aba&page=1&page_size=20"),
  },
  {
    id: "users-teachers-search-name",
    title: "Users: teachers search=lamar",
    method: "GET",
    needsSchool: false,
    destructive: false,
    note: "Positive hit on a last name. Expect 1 (Lamar Kendrick).",
    url: () => users("role=teachers&search=lamar&page=1&page_size=20"),
  },
  {
    id: "users-teachers-search-email",
    title: "Users: teachers search=sandralyght",
    method: "GET",
    needsSchool: false,
    destructive: false,
    note: "Email-only fragment. Expect 1 if search covers email.",
    url: () => users("role=teachers&search=sandralyght&page=1&page_size=20"),
  },
  {
    id: "users-teachers-search-school",
    title: "Users: teachers search=Sample",
    method: "GET",
    needsSchool: false,
    destructive: false,
    note: "Matches only the school name. Expect 2 if search covers school_name.",
    url: () => users("role=teachers&search=Sample&page=1&page_size=20"),
  },
  {
    id: "users-teachers-page-size-big",
    title: "Users: teachers page_size=500",
    method: "GET",
    needsSchool: false,
    destructive: false,
    note: "Read pagination.page_size in the response to see whether it is capped.",
    url: () => users("role=teachers&page=1&page_size=500"),
  },

  /* ───────────── Schools (kept until the live create/update/delete tests pass) ───────────── */
  {
    id: "create-school",
    title: "Create School (probe school, no logo)",
    method: "POST",
    needsSchool: false,
    destructive: false,
    form: true,
    note: "Creates a REAL school named 'Probe School <stamp>'. The new tenant_uuid is auto-selected afterwards.",
    url: () => SCHOOLS_ENDPOINTS.CREATE,
    body: createFields,
  },
  {
    id: "create-school-duplicate",
    title: "Create School (duplicate, expects 400)",
    method: "POST",
    needsSchool: false,
    destructive: false,
    form: true,
    note: "Run AFTER create-school in the same session. Same payload, so it should fail.",
    url: () => SCHOOLS_ENDPOINTS.CREATE,
    body: createFields,
  },
  {
    id: "update-school",
    title: "Update School (full documented payload)",
    method: "PATCH",
    needsSchool: true,
    destructive: true,
    note: "Use the probe school only. Sends every documented field, with subscription_plan 3.",
    url: (ctx) => SCHOOLS_ENDPOINTS.DETAIL(ctx.tenantUuid),
    body: (ctx) => ({
      name: `Probe School ${ctx.stamp} Updated`,
      school_code: `probeu${ctx.stamp}`,
      motto: "Probe motto",
      address: "43 Wetheral Road",
      city: "Owerri",
      state: "Imo State",
      country: "Nigeria",
      email: `updated${ctx.stamp}@example.com`,
      phone: "08011112222",
      description: "Probe description",
      expected_student_capacity: "400",
      subscription_plan: 3,
    }),
  },
  {
    id: "update-school-partial",
    title: "Update School (only motto)",
    method: "PATCH",
    needsSchool: true,
    destructive: true,
    note: "Checks that PATCH is a true partial update.",
    url: (ctx) => SCHOOLS_ENDPOINTS.DETAIL(ctx.tenantUuid),
    body: () => ({ motto: "Partial update motto" }),
  },
  {
    id: "delete-school-wrong-name",
    title: "Delete School (wrong confirm_name)",
    method: "DELETE",
    needsSchool: true,
    destructive: true,
    note: "Sends a wrong confirm_name to capture the rejection. The school should still exist afterwards.",
    url: (ctx) => SCHOOLS_ENDPOINTS.DETAIL(ctx.tenantUuid),
    body: () => ({ confirm_name: "definitely-not-the-name" }),
  },
  {
    id: "delete-school",
    title: "Delete School (confirm_name = school name)",
    method: "DELETE",
    needsSchool: true,
    destructive: true,
    note: "PERMANENT. Probe school only.",
    url: (ctx) => SCHOOLS_ENDPOINTS.DETAIL(ctx.tenantUuid),
    body: (ctx) => ({ confirm_name: ctx.schoolName }),
  },
];
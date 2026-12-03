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
// Suggested order: create-school, create-school-duplicate, update-school,
// update-school-partial, delete-school-wrong-name, delete-school.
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
  {
    id: "create-school",
    title: "Create School (probe school, no logo)",
    method: "POST",
    needsSchool: false,
    destructive: false,
    form: true,
    note: "Creates a REAL school named 'Probe School <stamp>'. The new tenant_uuid is auto-selected afterwards so you can update/delete it.",
    url: () => SCHOOLS_ENDPOINTS.CREATE,
    body: createFields,
  },
  {
    id: "create-school-duplicate",
    title: "Create School (duplicate, expects conflict)",
    method: "POST",
    needsSchool: false,
    destructive: false,
    form: true,
    note: "Run AFTER create-school in the same session. Same payload, so it should fail. Captures the conflict status and error shape.",
    url: () => SCHOOLS_ENDPOINTS.CREATE,
    body: createFields,
  },
  {
    id: "update-school",
    title: "Update School (full documented payload)",
    method: "PATCH",
    needsSchool: true,
    destructive: true,
    note: "Use the probe school only. Sends every documented field, with subscription_plan 3 and capacity as a string.",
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
    note: "Checks that PATCH is a true partial update. Other fields should stay unchanged.",
    url: (ctx) => SCHOOLS_ENDPOINTS.DETAIL(ctx.tenantUuid),
    body: () => ({ motto: "Partial update motto" }),
  },
  {
    id: "delete-school-wrong-name",
    title: "Delete School (wrong confirm_name)",
    method: "DELETE",
    needsSchool: true,
    destructive: true,
    note: "Safe-ish: sends a wrong confirm_name to capture the rejection status and message. The school should still exist afterwards.",
    url: (ctx) => SCHOOLS_ENDPOINTS.DETAIL(ctx.tenantUuid),
    body: () => ({ confirm_name: "definitely-not-the-name" }),
  },
  {
    id: "delete-school",
    title: "Delete School (confirm_name = school name)",
    method: "DELETE",
    needsSchool: true,
    destructive: true,
    note: "PERMANENT. Probe school only. If this is rejected, run the by-code probe next.",
    url: (ctx) => SCHOOLS_ENDPOINTS.DETAIL(ctx.tenantUuid),
    body: (ctx) => ({ confirm_name: ctx.schoolName }),
  },
  {
    id: "delete-school-by-code",
    title: "Delete School (confirm_name = school code)",
    method: "DELETE",
    needsSchool: true,
    destructive: true,
    note: "PERMANENT. Only needed if the name variant was rejected. Uses the code from the overview list.",
    url: (ctx) => SCHOOLS_ENDPOINTS.DETAIL(ctx.tenantUuid),
    body: (ctx) => ({ confirm_name: ctx.schoolCode }),
  },
];
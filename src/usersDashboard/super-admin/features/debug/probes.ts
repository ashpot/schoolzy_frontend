import { SCHOOLS_ENDPOINTS } from "@/usersDashboard/super-admin/features/schools/api";

export interface Probe {
  id: string;
  title: string;
  method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  needsSchool: boolean;
  destructive: boolean;
  note: string;
  url: (tenantUuid: string) => string;
  body?: unknown;
}

// One entry per endpoint we integrate. Delete the entry once it is wired.
export const PROBES: Probe[] = [
  {
    id: "suspend-school",
    title: "Suspend School",
    method: "POST",
    needsSchool: true,
    destructive: true,
    note: "Needs tenant_uuid from GET /platform/schools/overview/. No reactivate endpoint is documented.",
    url: (tenantUuid) => SCHOOLS_ENDPOINTS.SUSPEND(tenantUuid),
  },
];
import { API_BASE_URL } from "@/shared/config/api";
import type { UserKind } from "./types";

const BASE = `${API_BASE_URL}/platform/users/`;
const user = (tenant: string, id: number, tail = "") => `${BASE}${tenant}/${id}/${tail}`;

export const USERS_ENDPOINTS = {
  LIST: BASE, // live: GET ?role=&search=&school=&status=&page=&page_size=
  PROFILE: (tenant: string, id: number) => user(tenant, id), // live: GET
  LOGIN_AS: (tenant: string, id: number) => user(tenant, id, "login-as/"), // live: POST { reason }
  RESET_PASSWORD: (tenant: string, id: number) => user(tenant, id, "reset-password/"), // live: POST
  DEACTIVATE: (tenant: string, id: number) => user(tenant, id, "deactivate/"), // live: POST
  ACTIVATE: (tenant: string, id: number) => user(tenant, id, "activate/"), // live: POST
  DELETE: (tenant: string, id: number) => user(tenant, id, "delete/"), // live: DELETE (the doc says POST, DELETE is what works)
  END_IMPERSONATION: (sessionUuid: string) => `${BASE}impersonation/${sessionUuid}/end/`, // live: POST
} as const;

// Verified: role is required and plural. Anything else returns 400.
export const ROLE_PARAM: Record<UserKind, string> = {
  admin: "admins",
  teacher: "teachers",
  student: "students",
  parent: "parents",
};
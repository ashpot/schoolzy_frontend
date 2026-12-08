import { API_BASE_URL } from "@/shared/config/api";
import type { UserKind } from "./types";

export const USERS_ENDPOINTS = {
  LIST: `${API_BASE_URL}/platform/users/`, // live: GET ?role=&search=&school=&status=&page=&page_size=
} as const;

// Verified: role is required and plural. Anything else returns 400.
export const ROLE_PARAM: Record<UserKind, string> = {
  admin: "admins",
  teacher: "teachers",
  student: "students",
  parent: "parents",
};
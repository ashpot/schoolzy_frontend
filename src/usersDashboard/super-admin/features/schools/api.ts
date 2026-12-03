import { API_BASE_URL } from "@/shared/config/api";

const BASE = `${API_BASE_URL}/platform/schools/`;

export const SCHOOLS_ENDPOINTS = {
  LIST: `${BASE}overview/`, // live
  CREATE: `${BASE}create/`, // live: multipart/form-data
  DETAIL: (id: string) => `${BASE}${id}/`, // live: PATCH (update) and DELETE
  SUSPEND: (id: string) => `${BASE}${id}/suspend/`, // live
} as const;
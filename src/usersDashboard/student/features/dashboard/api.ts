import { API_BASE_URL } from "@/shared/config/api";

export const DASHBOARD_ENDPOINTS = {
  STUDENT: `${API_BASE_URL}/dashboard/student/`, // live: GET (tenant token + X-Tenant-Domain, added by apiRequest)
} as const;
import { API_BASE_URL } from "@/shared/config/api";

const BASE = `${API_BASE_URL}/platform/subscriptions/`;
const PLANS = `${API_BASE_URL}/platform/plans/`;

export const SUBSCRIPTIONS_ENDPOINTS = {
  PLANS, // live: GET (list) / POST (create)
  PLAN: (id: string | number) => `${PLANS}${id}/`, // live: PUT (edit) / PATCH (is_active)
  // TODO: paths below are guesses; confirm with the backend docs
  LIST: BASE,
  DETAIL: (id: string) => `${BASE}${id}/`,
  ACTION: (id: string, action: "renew" | "invoice" | "reminder" | "suspend" | "change-plan") =>
    `${BASE}${id}/${action}/`,
} as const;
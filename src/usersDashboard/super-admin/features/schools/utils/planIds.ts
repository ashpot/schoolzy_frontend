import type { SchoolPlan } from "../types";

// Verified with probes: 2 = Basic, 3 = Standard. Premium's id is unknown (no plans endpoint is documented).
// TODO: add Premium once the backend dev confirms its id.
export const PLAN_IDS: Partial<Record<SchoolPlan, number>> = { Basic: 2, Standard: 3 };

export function planIdFor(plan: string): number | null {
  const wanted = plan.trim().toLowerCase();
  const key = (Object.keys(PLAN_IDS) as SchoolPlan[]).find((k) => k.toLowerCase() === wanted);
  return key ? (PLAN_IDS[key] ?? null) : null;
}
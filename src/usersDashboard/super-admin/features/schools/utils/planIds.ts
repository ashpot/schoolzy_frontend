import type { SchoolPlan } from "../types";

// Verified with GET platform/plans/: Free 1, Basic 2, Standard 3, Premium 4.
// TODO: replace with the live plans list (usePlansLive) so new plans appear automatically.
export const PLAN_IDS: Partial<Record<SchoolPlan, number>> = { Basic: 2, Standard: 3, Premium: 4 };

export function planIdFor(plan: string): number | null {
  const wanted = plan.trim().toLowerCase();
  const key = (Object.keys(PLAN_IDS) as SchoolPlan[]).find((k) => k.toLowerCase() === wanted);
  return key ? (PLAN_IDS[key] ?? null) : null;
}
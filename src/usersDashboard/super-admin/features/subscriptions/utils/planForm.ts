import type { PlanFormValues } from "../schemas/plans";
import type { ApiFeature, PlanPayload, PlanRecord } from "../types/plans";
import { MANAGED_KEYS, TOGGLE_FEATURES } from "./planFeatures";

export const PLAN_FORM_DEFAULTS: PlanFormValues = {
  name: "",
  price: "",
  studentsLimit: "",
  staffLimit: "",
  features: ["results", "attendance"],
  active: true,
};

const limitText = (f?: ApiFeature) => (f?.limit == null ? "" : String(f.limit));

export const planToForm = (p: PlanRecord): PlanFormValues => ({
  name: p.name,
  price: String(p.price),
  studentsLimit: limitText(p.features.students),
  staffLimit: limitText(p.features.staff),
  features: TOGGLE_FEATURES.filter((f) => p.features[f.key]?.enabled).map((f) => f.key),
  active: p.active,
});

const limited = (text: string): ApiFeature => ({ enabled: true, limit: text.trim() === "" ? null : Number(text) });

// PUT replaces the whole feature set, so keys this form doesn't manage are carried over from the plan.
// Edits omit is_active (verified: PUT keeps it). Activation goes through PATCH instead.
export function buildPlanPayload(v: PlanFormValues, base?: PlanRecord): PlanPayload {
  const features: Record<string, ApiFeature> = {};
  if (base) {
    for (const [key, f] of Object.entries(base.features)) {
      if (!MANAGED_KEYS.has(key)) features[key] = f;
    }
  }
  features.students = limited(v.studentsLimit);
  features.staff = limited(v.staffLimit);
  for (const key of v.features) {
    features[key] = key === "cbt" ? { enabled: true, limit: base?.features.cbt?.limit ?? null } : { enabled: true };
  }

  const payload: PlanPayload = { name: v.name.trim(), price: Number(v.price).toFixed(2), features };
  if (!base) payload.is_active = v.active;
  return payload;
}
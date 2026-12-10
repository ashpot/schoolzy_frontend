import type { ApiPlan, ApiPlansResponse, PlanRecord, PlansData } from "../types/plans";

export const mapPlan = (p: ApiPlan): PlanRecord => ({
  id: p.id,
  name: p.name,
  price: Number(p.price) || 0,
  features: p.features ?? {},
  active: p.is_active,
  schools: p.schools_currently_using ?? null,
  createdAt: p.date_created,
  modifiedAt: p.last_modified,
});

export function mapPlansData(res: ApiPlansResponse): PlansData {
  const { summary, plans } = res.data;
  return {
    plans: plans.map(mapPlan),
    summary: {
      total: summary.total_plans ?? plans.length,
      active: summary.total_active_plans ?? 0,
      onTrial: summary.total_schools_on_trial ?? 0,
      mrr: summary.monthly_recurring_revenue ?? 0,
    },
  };
}
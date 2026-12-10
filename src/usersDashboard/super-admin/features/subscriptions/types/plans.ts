// Shapes verified with real probe reports (platform/plans/).
export interface ApiFeature {
  enabled: boolean;
  limit?: number | null; // null = unlimited
}

export interface ApiPlan {
  id: number;
  name: string;
  price: string; // "25000.00", per month
  features: Record<string, ApiFeature>;
  is_active: boolean;
  date_created: string;
  last_modified: string;
  schools_currently_using?: number; // only in the list response
}

export interface ApiPlansResponse {
  success: boolean;
  data: {
    summary: {
      total_plans: number;
      total_active_plans: number;
      total_schools_on_trial: number;
      monthly_recurring_revenue: number;
      currency: string;
    };
    plans: ApiPlan[];
  };
}

// POST / PUT / PATCH responses
export interface ApiPlanSaveResponse {
  success: boolean;
  message: string;
  data: ApiPlan;
}

// PUT replaces the whole feature set: anything omitted is removed.
export interface PlanPayload {
  name?: string;
  price?: string;
  features?: Record<string, ApiFeature>;
  is_active?: boolean;
}

export interface PlanRecord {
  id: number;
  name: string;
  price: number; // per month
  features: Record<string, ApiFeature>;
  active: boolean;
  schools: number | null;
  createdAt: string;
  modifiedAt: string;
}

export interface PlansSummary {
  total: number;
  active: number;
  onTrial: number;
  mrr: number;
}

export interface PlansData {
  plans: PlanRecord[];
  summary: PlansSummary;
}
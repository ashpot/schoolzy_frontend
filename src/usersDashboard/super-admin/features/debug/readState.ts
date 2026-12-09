import { API_BASE_URL } from "@/shared/config/api";
import { ApiError, apiFetch } from "@/super-admin-auth/apiClient";
import { SCHOOLS_ENDPOINTS } from "@/usersDashboard/super-admin/features/schools/api";
import type { ApiSchoolsOverviewResponse } from "@/usersDashboard/super-admin/features/schools/types";

// Used for the stateBefore / stateAfter blocks of a probe report.
export type RawState = Record<string, unknown>;

const fail = (e: unknown): RawState =>
  e instanceof ApiError ? { found: false, httpStatus: e.status, note: e.message } : { found: false, note: "read failed" };

export async function readSchool(tenantUuid: string): Promise<RawState> {
  try {
    const res = await apiFetch<ApiSchoolsOverviewResponse>(SCHOOLS_ENDPOINTS.LIST);
    const total = (res.data as unknown as { overview?: { total_schools?: number } }).overview?.total_schools;
    const hit = res.data.schools.results.find((s) => s.tenant_uuid === tenantUuid);
    if (!hit) return { found: false, totalSchools: total, note: "Not on page 1 of the overview list" };
    return { found: true, status: hit.status, name: hit.name, code: hit.code, totalSchools: total };
  } catch (e) {
    return fail(e);
  }
}

interface ProfileRes {
  data: { status: string; is_active: boolean; is_locked: boolean; full_name: string; email: string | null };
}

export async function readUser(tenantUuid: string, userId: string): Promise<RawState> {
  if (!tenantUuid || !userId) return { found: false, note: "no school or user id" };
  try {
    const res = await apiFetch<ProfileRes>(`${API_BASE_URL}/platform/users/${tenantUuid}/${userId}/`);
    const u = res.data;
    return { found: true, name: u.full_name, email: u.email, status: u.status, is_active: u.is_active, is_locked: u.is_locked };
  } catch (e) {
    return fail(e);
  }
}

interface PlansRes {
  data: {
    summary: { total_plans: number; total_active_plans: number };
    plans: { id: number; name: string; price: string; is_active: boolean; features: Record<string, unknown> }[];
  };
}

export async function readPlans(planId: string): Promise<RawState> {
  try {
    const res = await apiFetch<PlansRes>(`${API_BASE_URL}/platform/plans/`);
    const { summary, plans } = res.data;
    const base = { totalPlans: summary.total_plans, activePlans: summary.total_active_plans, listed: plans.length };
    if (!planId) return base;
    const hit = plans.find((p) => String(p.id) === planId);
    if (!hit) return { ...base, found: false, note: "Not in the list (a deactivated plan may be hidden)" };
    return { ...base, found: true, name: hit.name, price: hit.price, is_active: hit.is_active, featureKeys: Object.keys(hit.features) };
  } catch (e) {
    return fail(e);
  }
}
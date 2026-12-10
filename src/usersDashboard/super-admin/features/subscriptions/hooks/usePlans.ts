import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, apiFetch } from "@/super-admin-auth/apiClient";
import { SUBSCRIPTIONS_ENDPOINTS } from "../api";
import type { ApiPlanSaveResponse, ApiPlansResponse, PlanPayload } from "../types/plans";
import { mapPlansData } from "../utils/mapPlans";

export const PLANS_KEY = ["sa-plans"] as const;

// LIVE: GET /platform/plans/
export const usePlansLive = () =>
  useQuery({
    queryKey: PLANS_KEY,
    queryFn: async () => {
      const res = await apiFetch<ApiPlansResponse>(SUBSCRIPTIONS_ENDPOINTS.PLANS);
      if (!res?.data?.plans) throw new ApiError(500, "Malformed plans response", res);
      return mapPlansData(res);
    },
    staleTime: 30_000,
    retry: (count, err) => !(err instanceof ApiError && err.status === 401) && count < 2,
  });

interface SaveVars {
  id?: number; // undefined = create
  payload: PlanPayload;
}

// LIVE: POST /platform/plans/ (create) or PUT /platform/plans/<id>/ (edit)
export const useSavePlanLive = () => {
  const qc = useQueryClient();
  return useMutation<ApiPlanSaveResponse, Error, SaveVars>({
    mutationFn: ({ id, payload }) =>
      id === undefined
        ? apiFetch<ApiPlanSaveResponse>(SUBSCRIPTIONS_ENDPOINTS.PLANS, { method: "POST", body: payload })
        : apiFetch<ApiPlanSaveResponse>(SUBSCRIPTIONS_ENDPOINTS.PLAN(id), { method: "PUT", body: payload }),
    // The save responses lack schools_currently_using, so refetch the list.
    onSuccess: () => qc.invalidateQueries({ queryKey: PLANS_KEY }),
  });
};

// LIVE: PATCH /platform/plans/<id>/ { is_active }. The plan stays in the list (verified).
export const useSetPlanActive = () => {
  const qc = useQueryClient();
  return useMutation<ApiPlanSaveResponse, Error, { id: number; active: boolean }>({
    mutationFn: ({ id, active }) =>
      apiFetch<ApiPlanSaveResponse>(SUBSCRIPTIONS_ENDPOINTS.PLAN(id), {
        method: "PATCH",
        body: { is_active: active },
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: PLANS_KEY }),
  });
};
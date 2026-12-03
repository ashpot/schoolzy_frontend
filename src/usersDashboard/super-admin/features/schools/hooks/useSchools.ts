import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { ApiError, apiFetch } from "@/super-admin-auth/apiClient";
import { SCHOOLS_ENDPOINTS } from "../api";
import type { CreateSchoolValues } from "../schemas";
import type { School, SchoolStatus, SchoolsListData } from "../types";
import type {
  ApiCreateSchoolResponse,
  ApiDeleteSchoolResponse,
  ApiSuspendResponse,
  ApiUpdateSchoolResponse,
  CreatedSchoolResult,
  UpdateSchoolPayload,
} from "../types/actions";
import { mockDelay } from "../data/mockApi";
import { buildSchoolFormData } from "../utils/buildSchoolFormData";
import { fetchAllSchools } from "./fetchSchools";

export { fetchAllSchools };
export const SCHOOLS_KEY = ["sa-schools"] as const;

export const useSchools = () =>
  useQuery({
    queryKey: SCHOOLS_KEY,
    queryFn: fetchAllSchools,
    staleTime: 30_000,
    // Never retry auth failures; apiClient already ended the session on 401.
    retry: (count, err) => !(err instanceof ApiError && err.status === 401) && count < 2,
  });

// Used by the mutations that are still mocked (they edit the cached list only).
export function patchSchools(qc: QueryClient, fn: (schools: School[]) => School[]) {
  qc.setQueryData<SchoolsListData>(SCHOOLS_KEY, (old) =>
    old ? { ...old, schools: fn(old.schools) } : old
  );
}

const setStatus = (status: SchoolStatus) => (schools: School[], id: string) =>
  schools.map((s) => (s.id === id ? { ...s, status } : s));

// Callers pass the numeric school id; tenantUuid and name are looked up from the cached list.
function cachedSchool(qc: QueryClient, id: string): School {
  const school = qc.getQueryData<SchoolsListData>(SCHOOLS_KEY)?.schools.find((s) => s.id === id);
  if (!school?.tenantUuid) throw new Error("This school isn't loaded. Refresh and try again.");
  return school;
}

const refetchList = (qc: QueryClient) => qc.invalidateQueries({ queryKey: SCHOOLS_KEY });

// LIVE: POST /platform/schools/create/ (multipart). Slow (5-16s in probes): keep isPending true.
export const useCreateSchool = () => {
  const qc = useQueryClient();
  return useMutation<CreatedSchoolResult, Error, CreateSchoolValues>({
    mutationFn: async (values) => {
      const res = await apiFetch<ApiCreateSchoolResponse>(SCHOOLS_ENDPOINTS.CREATE, {
        method: "POST",
        body: buildSchoolFormData(values),
      });
      return {
        name: res.data.school.name,
        code: res.data.school.code,
        domain: res.data.tenant_domain,
        adminEmail: res.data.admin.email,
        adminUsername: res.data.admin.username,
      };
    },
    onSuccess: () => refetchList(qc),
  });
};

interface UpdateVars {
  id: string;
  changes: UpdateSchoolPayload;
}

// LIVE: PATCH /platform/schools/<tenant_uuid>/ (true partial update, one probe took 58s)
export const useUpdateSchool = () => {
  const qc = useQueryClient();
  return useMutation<ApiUpdateSchoolResponse, Error, UpdateVars>({
    mutationFn: ({ id, changes }) =>
      apiFetch<ApiUpdateSchoolResponse>(SCHOOLS_ENDPOINTS.DETAIL(cachedSchool(qc, id).tenantUuid), {
        method: "PATCH",
        body: changes,
      }),
    onSuccess: () => refetchList(qc),
  });
};

// LIVE: DELETE /platform/schools/<tenant_uuid>/ with { confirm_name } = the EXACT school name.
export const useDeleteSchool = () => {
  const qc = useQueryClient();
  return useMutation<ApiDeleteSchoolResponse, Error, string>({
    mutationFn: (id) => {
      const school = cachedSchool(qc, id);
      return apiFetch<ApiDeleteSchoolResponse>(SCHOOLS_ENDPOINTS.DETAIL(school.tenantUuid), {
        method: "DELETE",
        body: { confirm_name: school.name },
      });
    },
    onSuccess: () => refetchList(qc),
  });
};

// LIVE: POST /platform/schools/<tenant_uuid>/suspend/ (200, overview reflects it at once)
export const useSuspendSchool = () => {
  const qc = useQueryClient();
  return useMutation<ApiSuspendResponse, Error, string>({
    mutationFn: (id) =>
      apiFetch<ApiSuspendResponse>(SCHOOLS_ENDPOINTS.SUSPEND(cachedSchool(qc, id).tenantUuid), {
        method: "POST",
      }),
    onSuccess: () => refetchList(qc),
  });
};

// Factory for the by-id actions that are still mocked
function createSchoolAction(
  run: (id: string) => Promise<unknown>,
  apply?: (schools: School[], id: string) => School[]
) {
  return function useSchoolAction() {
    const qc = useQueryClient();
    return useMutation({
      mutationFn: run,
      onSuccess: (_data, id) => {
        if (apply) patchSchools(qc, (schools) => apply(schools, id));
      },
    });
  };
}

// TODO: still mocked. No reactivate endpoint is documented. Ask the backend dev.
export const useReactivateSchool = createSchoolAction(async () => {
  // return apiFetch(SCHOOLS_ENDPOINTS.REACTIVATE(tenantUuid), { method: "POST" });
  await mockDelay(700);
}, setStatus("Active"));

// TODO: still mocked. The backend must return a short-lived, audited token,
// then open the school's site with it in a new tab.
export const useImpersonateSchoolAdmin = createSchoolAction(async () => {
  // return apiFetch(SCHOOLS_ENDPOINTS.IMPERSONATE(tenantUuid), { method: "POST" });
  await mockDelay(700);
});
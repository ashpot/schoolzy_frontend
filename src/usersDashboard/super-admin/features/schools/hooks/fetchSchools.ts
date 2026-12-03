import { API_BASE_URL } from "@/shared/config/api";
import { ApiError, apiFetch } from "@/super-admin-auth/apiClient";
import { debugLog } from "@/super-admin-auth/utils/debug";
import { SCHOOLS_ENDPOINTS } from "../api";
import type { ApiSchool, ApiSchoolsOverviewResponse, SchoolsListData } from "../types";
import { mapSchoolsData } from "../utils/mapSchools";

const MAX_PAGES = 50; // safety cap while following `next` links

// `next` links are only followed on the API's own host, and rebuilt on the API origin,
// so a bad link can never send the auth token elsewhere (or downgrade to http).
function sameOriginUrl(next: string): string | null {
  try {
    const api = new URL(API_BASE_URL);
    const link = new URL(next);
    if (link.hostname !== api.hostname) return null;
    return `${api.origin}${link.pathname}${link.search}`;
  } catch {
    return null;
  }
}

export async function fetchAllSchools(): Promise<SchoolsListData> {
  const first = await apiFetch<ApiSchoolsOverviewResponse>(SCHOOLS_ENDPOINTS.LIST);
  const data = first?.data;
  if (!data?.overview || !data.schools) throw new ApiError(500, "Malformed schools response", first);

  const results: ApiSchool[] = [...data.schools.results];
  let next = data.schools.next;
  let pages = 1;

  while (next && pages < MAX_PAGES) {
    const url = sameOriginUrl(next);
    if (!url) break;
    const page = await apiFetch<ApiSchoolsOverviewResponse>(url);
    results.push(...(page?.data?.schools?.results ?? []));
    next = page?.data?.schools?.next ?? null;
    pages += 1;
  }

  const mapped = mapSchoolsData(data.overview, results);
  debugLog("schools mapped (view model)", mapped);
  return mapped;
}
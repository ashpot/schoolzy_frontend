import { ApiError, apiFetch } from "@/super-admin-auth/apiClient";
import { ROLE_PARAM, USERS_ENDPOINTS } from "../api";
import type { PlatformUser, UsersPage, UsersQuery } from "../types";
import type { ApiUsersResponse } from "../types/api";
import { mapUsersPage } from "../utils/mapUsers";

const MAX_PAGE_SIZE = 100; // the API rejects anything larger
const MAX_PAGES = 50; // safety cap for export

export function buildUsersUrl(q: UsersQuery): string {
  const p = new URLSearchParams({
    role: ROLE_PARAM[q.kind],
    page: String(q.page),
    page_size: String(Math.min(q.pageSize, MAX_PAGE_SIZE)),
  });
  if (q.search.trim()) p.set("search", q.search.trim());
  if (q.school) p.set("school", q.school);
  if (q.status === "Locked") p.set("status", "Locked"); // status=Active would include locked users
  return `${USERS_ENDPOINTS.LIST}?${p.toString()}`;
}

export async function fetchUsersPage(q: UsersQuery): Promise<UsersPage> {
  const res = await apiFetch<ApiUsersResponse>(buildUsersUrl(q));
  if (!res?.data?.pagination) throw new ApiError(500, "Malformed users response", res);
  return mapUsersPage(q.kind, res);
}

// Used by Export: walks every page with the current search and filters.
export async function fetchAllUsers(q: Omit<UsersQuery, "page" | "pageSize">): Promise<PlatformUser[]> {
  const all: PlatformUser[] = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const res = await fetchUsersPage({ ...q, page, pageSize: MAX_PAGE_SIZE });
    all.push(...res.users);
    if (page >= res.totalPages) break;
  }
  return all;
}
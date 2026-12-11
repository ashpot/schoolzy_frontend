import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/shared/lib/apiClient";
import { DASHBOARD_ENDPOINTS } from "../api";
import type { ParentDashboardResponse } from "../types";
import { mapChildren, mapParent } from "../utils/mapDashboard";

// Both hooks share one cached request; each maps the part it needs.
const KEY = ["dashboard", "parent"] as const;
const load = () => apiRequest<ParentDashboardResponse>(DASHBOARD_ENDPOINTS.PARENT);

export const useParentDetails = () => useQuery({ queryKey: KEY, queryFn: load, staleTime: 30_000, select: mapParent });
export const useMyKids = () => useQuery({ queryKey: KEY, queryFn: load, staleTime: 30_000, select: mapChildren });
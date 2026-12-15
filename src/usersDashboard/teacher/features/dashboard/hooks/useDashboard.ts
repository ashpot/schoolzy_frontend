import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/shared/lib/apiClient";
import { DASHBOARD_ENDPOINTS } from "../api";
import type { TeacherDashboardResponse } from "../types";
import { mapTeacher, mapTeacherSubjects } from "../utils/mapDashboard";

// Both hooks share one cached request; each maps the part it needs.
const KEY = ["dashboard", "teacher"] as const;
const load = () => apiRequest<TeacherDashboardResponse>(DASHBOARD_ENDPOINTS.TEACHER);

export const useTeacherDetails = () =>
  useQuery({ queryKey: KEY, queryFn: load, staleTime: 30_000, select: mapTeacher });

export const useMySubjects = () => {
  const query = useQuery({ queryKey: KEY, queryFn: load, staleTime: 30_000, select: mapTeacherSubjects });
  return { ...query, data: query.data ?? [] };
};
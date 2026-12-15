import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/shared/lib/apiClient";
import { DASHBOARD_ENDPOINTS } from "../api";
import type { StudentDashboardResponse } from "../types";
import { mapStudent, mapStudentSubjects } from "../utils/mapDashboard";

// Both hooks share one cached request; each maps the part it needs.
const KEY = ["dashboard", "student"] as const;
const load = () => apiRequest<StudentDashboardResponse>(DASHBOARD_ENDPOINTS.STUDENT);

export const useStudentDetails = () =>
  useQuery({ queryKey: KEY, queryFn: load, staleTime: 30_000, select: mapStudent });

export const useMySubjects = () =>
  useQuery({ queryKey: KEY, queryFn: load, staleTime: 30_000, select: mapStudentSubjects });
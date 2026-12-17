import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/shared/lib/apiClient";
import { ATTENDANCE_ENDPOINTS } from "../api";
import { mapAttendanceSummary, mapTermOptions } from "../utils/mapAttendanceSummary";
import type { RawAttendanceSummary, RawTerm } from "../types/api";

export interface SummaryParams {
  classId: string;
  termId: string;
}

export const useTermOptions = () =>
  useQuery({
    queryKey: ["my-classes", "terms"],
    queryFn: () => apiRequest<RawTerm[]>(ATTENDANCE_ENDPOINTS.terms),
    select: mapTermOptions,
  });

export const useAttendanceSummary = (params: SummaryParams | null) =>
  useQuery({
    queryKey: ["attendance-summary", params?.classId, params?.termId],
    queryFn: () => {
      const p = params as SummaryParams;
      return apiRequest<RawAttendanceSummary>(ATTENDANCE_ENDPOINTS.summary(p.classId, p.termId));
    },
    enabled: Boolean(params),
    select: mapAttendanceSummary,
  });
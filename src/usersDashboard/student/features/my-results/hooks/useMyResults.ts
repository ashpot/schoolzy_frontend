import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/shared/lib/apiClient";
import { MY_RESULTS_ENDPOINTS } from "../api";
import { getCurrentUserId, mapResult, mapTermOptions } from "../utils/mapResult";
import type { RawStudentResult, RawTerm } from "../types/api";

export const useTermOptions = () =>
  useQuery({
    queryKey: ["my-results", "terms"],
    queryFn: () => apiRequest<RawTerm[]>(MY_RESULTS_ENDPOINTS.TERMS),
    select: mapTermOptions,
  });

export const useMyResult = (termId: string | null) =>
  useQuery({
    queryKey: ["my-results", "sheet", termId],
    queryFn: () => {
      const id = getCurrentUserId();
      if (id === null) throw new Error("Could not identify your account. Please sign in again.");
      return apiRequest<RawStudentResult>(MY_RESULTS_ENDPOINTS.RESULT(id, termId as string));
    },
    enabled: Boolean(termId),
    select: mapResult,
  });
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/shared/lib/apiClient";
import { MY_CLASS_ENDPOINTS } from "../api";
import { getCurrentUserId, mapClassmates, mapMyClass } from "../utils/mapClassmates";
import type { RawClassmate, RawStudentDashboard } from "../types";

export const useMyClass = () => {
  const info = useQuery({
    queryKey: ["my-class", "dashboard"],
    queryFn: () => apiRequest<RawStudentDashboard>(MY_CLASS_ENDPOINTS.STUDENT_DASHBOARD),
    select: mapMyClass,
  });

  const classGroupId = info.data?.classGroupId ?? null;

  const classmates = useQuery({
    queryKey: ["my-class", "classmates", classGroupId],
    queryFn: () => apiRequest<RawClassmate[]>(MY_CLASS_ENDPOINTS.CLASSMATES(classGroupId as number)),
    enabled: classGroupId !== null,
    select: (rows) => mapClassmates(rows, getCurrentUserId()),
  });

  return { info, classmates };
};
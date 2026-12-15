import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/shared/lib/apiClient";
import { DASHBOARD_ENDPOINTS } from "../../dashboard/api";
import { CLASS_LIST_ENDPOINTS } from "../api";
import { mapClassOptions, mapStudents } from "../utils/mapClassList";
import type { RawClassStudent, RawTeacherDashboard } from "../types/api";

// Same key and raw shape as the teacher dashboard hooks, so no extra request is made.
export const useAssignedClassOptions = () =>
  useQuery({
    queryKey: ["dashboard", "teacher"],
    queryFn: () => apiRequest<RawTeacherDashboard>(DASHBOARD_ENDPOINTS.TEACHER),
    select: mapClassOptions,
  });

export const useClassStudents = (classGroupId: string | null) =>
  useQuery({
    queryKey: ["class-students", classGroupId],
    queryFn: () => apiRequest<RawClassStudent[]>(CLASS_LIST_ENDPOINTS.students(classGroupId as string)),
    enabled: Boolean(classGroupId),
    select: mapStudents,
  });
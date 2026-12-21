import { API_BASE_URL } from "@/shared/config/api";

export const MY_CLASS_ENDPOINTS = {
  STUDENT_DASHBOARD: `${API_BASE_URL}/dashboard/student/`,
  // Docs say ?class-group= but the server only honours ?class_group=
  CLASSMATES: (classGroupId: number) => `${API_BASE_URL}/users/?class_group=${classGroupId}`,
};
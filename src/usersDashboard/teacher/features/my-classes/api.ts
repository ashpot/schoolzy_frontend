import { API_BASE_URL } from "@/shared/config/api";

export const CLASS_LIST_ENDPOINTS = {
  // The docs say "class-group", but the backend only honours "class_group".
  students: (classGroupId: string) =>
    `${API_BASE_URL}/users/?class_group=${encodeURIComponent(classGroupId)}`,
};

export const ATTENDANCE_ENDPOINTS = {
  terms: `${API_BASE_URL}/academics/terms/`,
  // The docs say learning/attendance/analytics/ (404). The working path is under academics/.
  summary: (classGroupId: string, termId: string) =>
    `${API_BASE_URL}/academics/attendance/analytics/?class_group_id=${encodeURIComponent(classGroupId)}&term_id=${encodeURIComponent(termId)}`,
};
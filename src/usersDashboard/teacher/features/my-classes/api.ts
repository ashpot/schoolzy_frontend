import { API_BASE_URL } from "@/shared/config/api";

export const CLASS_LIST_ENDPOINTS = {
  // The docs say "class-group", but the backend only honours "class_group".
  students: (classGroupId: string) =>
    `${API_BASE_URL}/users/?class_group=${encodeURIComponent(classGroupId)}`,
};
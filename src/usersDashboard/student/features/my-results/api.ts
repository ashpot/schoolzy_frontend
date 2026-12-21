import { API_BASE_URL } from "@/shared/config/api";

export const MY_RESULTS_ENDPOINTS = {
  TERMS: `${API_BASE_URL}/academics/terms/`,
  RESULT: (studentId: number, termId: string) =>
    `${API_BASE_URL}/results/students/${studentId}/results/?term=${encodeURIComponent(termId)}`,
};
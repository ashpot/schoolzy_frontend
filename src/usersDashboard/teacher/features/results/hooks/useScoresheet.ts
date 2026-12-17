import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/shared/lib/apiClient";
import { DASHBOARD_ENDPOINTS } from "../../dashboard/api";
import { useTermOptions } from "../../my-classes/hooks/useAttendanceSummary";
import { RESULTS_ENDPOINTS } from "../api";
import { titleCase, toScoresheet } from "../utils/scoresheetMapper";
import type {
  AssessmentTypeRaw, BulkScoresPayload, BulkScoresResponse, Scoresheet,
  ScoresheetResponse, ScoresheetSetup, TeacherDashboardRaw,
} from "../types/uploadResults";

// Classes and subjects come from the teacher's own assignments, so nothing else can be picked.
// Same query key as the dashboard hooks: no extra request.
export const useResultSetupOptions = (classGroupId: string) => {
  const terms = useTermOptions();
  const dash = useQuery({
    queryKey: ["dashboard", "teacher"],
    queryFn: () => apiRequest<TeacherDashboardRaw>(DASHBOARD_ENDPOINTS.TEACHER),
  });

  const groupOptions = [
    ...new Map(
      (dash.data?.assigned_classes ?? []).map((c) => [
        c.class_group_id,
        { value: String(c.class_group_id), label: c.class_group__name.trim().toUpperCase() },
      ])
    ).values(),
  ];

  const subjectOptions = classGroupId
    ? [
        ...new Map(
          (dash.data?.assigned_subjects ?? [])
            .filter((s) => String(s.class_group_id) === classGroupId)
            .map((s) => [s.subject_id, { value: String(s.subject_id), label: titleCase(s.subject__name) }])
        ).values(),
      ]
    : [];

  return {
    termOptions: (terms.data ?? []).map(({ value, label }) => ({ value, label })),
    activeTermId: terms.data?.find((t) => t.isActive)?.value ?? "",
    groupOptions,
    subjectOptions,
    loading: terms.isLoading || dash.isLoading,
    error: terms.isError || dash.isError,
  };
};

// The sheet gives ids + names only, so max marks and weights are fetched alongside it.
// If that list fails the sheet still loads, just without limits or totals.
export const useLoadScoresheet = () =>
  useMutation({
    mutationFn: async (s: ScoresheetSetup): Promise<Scoresheet> => {
      const [raw, types] = await Promise.all([
        apiRequest<ScoresheetResponse>(RESULTS_ENDPOINTS.SCORESHEET(s.term, s.classGroup, s.subject)),
        apiRequest<AssessmentTypeRaw[]>(RESULTS_ENDPOINTS.ASSESSMENT_TYPES).catch(() => [] as AssessmentTypeRaw[]),
      ]);
      return toScoresheet(raw, new Map(types.map((t) => [t.id, t])));
    },
  });

export const useSaveScores = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: BulkScoresPayload) =>
      apiRequest<BulkScoresResponse>(RESULTS_ENDPOINTS.BULK_SCORES, {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["class-results"] }),
  });
};
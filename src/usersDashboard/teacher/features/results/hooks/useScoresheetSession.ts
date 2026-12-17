import { useEffect, useMemo, useRef, useState } from "react";
import { useLoadScoresheet, useSaveScores } from "./useScoresheet";
import { buildPayload, toInputs } from "../utils/scoresheetMapper";
import { countChanged, countProblems } from "../utils/scoreSheetMath";
import { applyEdits, clearDraft, diffEdits, readDraft, writeDraft, type ScoreDraft } from "../utils/scoreDraft";
import type { SaveSummary, ScoreInputs, Scoresheet, ScoresheetSetup } from "../types/uploadResults";

// Owns the loaded scoresheet and the typed values, and mirrors unsaved edits to localStorage
export function useScoresheetSession() {
  const loadM = useLoadScoresheet();
  const saveM = useSaveScores();
  const [initialDraft] = useState<ScoreDraft | null>(readDraft);

  const [setup, setSetup] = useState<ScoresheetSetup | null>(null);
  const [sheet, setSheet] = useState<Scoresheet | null>(null);
  const [inputs, setInputs] = useState<ScoreInputs>({});
  const [original, setOriginal] = useState<ScoreInputs>({});
  const [search, setSearch] = useState("");
  const [saved, setSaved] = useState<SaveSummary | null>(null);
  const [resumed, setResumed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | undefined>();
  const loadId = useRef(0); // ignores stale responses

  const changedCount = useMemo(() => (sheet ? countChanged(sheet, inputs, original) : 0), [sheet, inputs, original]);
  const problemCount = useMemo(() => (sheet ? countProblems(sheet, inputs, original) : 0), [sheet, inputs, original]);

  useEffect(() => {
    if (!sheet || !setup) return;
    writeDraft({ setup, edits: diffEdits(sheet, inputs, original) });
  }, [sheet, setup, inputs, original]);

  const load = async (next: ScoresheetSetup, draft?: ScoreDraft) => {
    const id = ++loadId.current;
    setLoading(true);
    setLoadError(undefined);
    saveM.reset();
    try {
      const fresh = await loadM.mutateAsync(next);
      if (id !== loadId.current) return;
      const base = toInputs(fresh);
      setSheet(fresh);
      setSetup(next);
      setOriginal(base);
      setInputs(draft ? applyEdits(base, draft.edits) : base);
      setSaved(null);
      setSearch("");
      setResumed(!!draft && Object.keys(draft.edits).length > 0);
    } catch (e) {
      if (id !== loadId.current) return;
      setLoadError(e instanceof Error ? e.message : "Couldn't load the scoresheet");
    } finally {
      if (id === loadId.current) setLoading(false);
    }
  };

  const clear = () => {
    loadId.current += 1; // invalidate any in-flight load
    clearDraft();
    saveM.reset();
    setSheet(null);
    setSetup(null);
    setInputs({});
    setOriginal({});
    setSearch("");
    setSaved(null);
    setResumed(false);
    setLoading(false);
    setLoadError(undefined);
  };

  const setScore = (studentId: number, colId: number, value: string) => {
    setInputs((prev) => ({
      ...prev,
      [String(studentId)]: { ...prev[String(studentId)], [String(colId)]: value },
    }));
    setSaved(null);
    if (saveM.isError) saveM.reset();
  };

  const resetChanges = () => {
    setInputs(original);
    setSaved(null);
    saveM.reset();
  };

  const save = () => {
    if (!sheet || !setup || changedCount === 0 || problemCount > 0) return;
    const payload = buildPayload(setup, sheet, inputs, original);
    if (payload[0].students.length === 0) return;
    const snapshot = inputs; // edits typed while saving stay marked as changed
    saveM.mutate(payload, {
      onSuccess: (res) => {
        setOriginal(snapshot);
        setSaved({ created: res.created, updated: res.updated });
        setResumed(false);
      },
    });
  };

  return {
    initialDraft, setup, sheet, inputs, original, search, setSearch, saved, resumed,
    loading, loadError, changedCount, problemCount,
    isSaving: saveM.isPending,
    saveError: saveM.error?.message,
    load, clear, setScore, resetChanges, save,
  };
}
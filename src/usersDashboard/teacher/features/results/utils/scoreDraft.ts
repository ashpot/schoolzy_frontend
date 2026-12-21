import { getTenant } from "@/shared/utils/tenant";
import type { ScoreInputs, Scoresheet, ScoresheetSetup } from "../types/uploadResults";
import { cellValue, normalize } from "./scoreSheetMath";

// Only the edited cells are stored, so a draft never overwrites scores saved meanwhile
export interface ScoreDraft {
  setup: ScoresheetSetup;
  edits: Record<string, Record<string, string>>;
}

function storageKey(): string {
  let userId = "anon";
  try {
    const u = JSON.parse(localStorage.getItem("schoolzy_user") ?? "null");
    userId = String(u?.id ?? u?.user?.id ?? "anon");
  } catch { /* ignore malformed value */ }
  return `schoolzy:teacher-scores-draft:v1:${getTenant() ?? "default"}:${userId}`;
}

export function clearDraft(): void {
  try { localStorage.removeItem(storageKey()); } catch { /* storage unavailable */ }
}

export function writeDraft(draft: ScoreDraft): void {
  try { localStorage.setItem(storageKey(), JSON.stringify(draft)); } catch { /* quota / private mode */ }
}

export function readDraft(): ScoreDraft | null {
  try {
    const raw = localStorage.getItem(storageKey());
    if (!raw) return null;
    const d = JSON.parse(raw) as ScoreDraft;
    const s = d?.setup;
    const valid = !!s && typeof s.term === "string" && typeof s.classGroup === "string"
      && typeof s.subject === "string" && !!d.edits && typeof d.edits === "object";
    if (!valid) { clearDraft(); return null; }
    return d;
  } catch {
    return null;
  }
}

export function diffEdits(sheet: Scoresheet, inputs: ScoreInputs, original: ScoreInputs): ScoreDraft["edits"] {
  const edits: ScoreDraft["edits"] = {};
  for (const r of sheet.rows) {
    for (const c of sheet.columns) {
      const now = cellValue(inputs, r.studentId, c.id);
      if (normalize(now) === normalize(cellValue(original, r.studentId, c.id))) continue;
      (edits[String(r.studentId)] ??= {})[String(c.id)] = now;
    }
  }
  return edits;
}

export function applyEdits(base: ScoreInputs, edits: ScoreDraft["edits"]): ScoreInputs {
  const next: ScoreInputs = Object.fromEntries(Object.entries(base).map(([k, v]) => [k, { ...v }]));
  for (const [sid, cols] of Object.entries(edits)) {
    if (!next[sid]) continue; // student no longer on the sheet
    for (const [cid, value] of Object.entries(cols)) if (cid in next[sid]) next[sid][cid] = value;
  }
  return next;
}
import { computeGrade } from "./gradeUtils";
import type { ScoreInputs, SheetColumn, Scoresheet } from "../types/uploadResults";

const INT = /^-?\d+$/;

export const cellValue = (inputs: ScoreInputs, studentId: number, colId: number) =>
  inputs[String(studentId)]?.[String(colId)] ?? "";

// "05", " 5" and "5" are the same score
export function normalize(v: string): string {
  const t = v.trim();
  return INT.test(t) ? String(Number(t)) : t;
}

// "" when the cell is fine. The backend accepts any integer, so these limits live here.
export function cellError(value: string, col: SheetColumn, wasSaved: boolean): string {
  const v = value.trim();
  if (v === "") return wasSaved ? "A saved score can't be cleared" : "";
  if (!INT.test(v)) return Number.isFinite(Number(v)) ? "Whole numbers only" : "Numbers only";
  const n = Number(v);
  if (n < 0) return "Can't be negative";
  if (col.max !== null && n > col.max) return `Max is ${col.max}`;
  return "";
}

const changedCells = (sheet: Scoresheet, inputs: ScoreInputs, original: ScoreInputs) =>
  sheet.rows.flatMap((r) =>
    sheet.columns
      .filter((c) => normalize(cellValue(inputs, r.studentId, c.id)) !== normalize(cellValue(original, r.studentId, c.id)))
      .map((c) => ({ r, c }))
  );

export const countChanged = (sheet: Scoresheet, inputs: ScoreInputs, original: ScoreInputs) =>
  changedCells(sheet, inputs, original).length;

// Only edited cells can block saving, so old values already in the database never lock the page
export const countProblems = (sheet: Scoresheet, inputs: ScoreInputs, original: ScoreInputs) =>
  changedCells(sheet, inputs, original).filter(
    ({ r, c }) =>
      cellError(cellValue(inputs, r.studentId, c.id), c, normalize(cellValue(original, r.studentId, c.id)) !== "") !== ""
  ).length;

export interface RowSummary {
  filled: number;
  total: number | null; // weighted points from valid cells
  max: number | null; // sum of the weights
  grade: string | null; // only when every column is filled and valid
  invalid: boolean;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

// Each score counts as (score ÷ base mark) × terminal percentage
export function summarizeRow(columns: SheetColumn[], row: Record<string, string> | undefined): RowSummary {
  const cells = columns.map((c) => ({ c, v: (row?.[String(c.id)] ?? "").trim() }));
  const filled = cells.filter(({ v }) => v !== "").length;
  const invalid = cells.some(({ c, v }) => v !== "" && cellError(v, c, false) !== "");
  const computable = columns.length > 0 && columns.every((c) => !!c.max && c.weight !== null);
  if (!computable || filled === 0) return { filled, total: null, max: null, grade: null, invalid };

  const max = columns.reduce((s, c) => s + (c.weight as number), 0);
  const raw = cells.reduce(
    (s, { c, v }) =>
      v === "" || cellError(v, c, false) !== ""
        ? s
        : s + (Number(v) / (c.max as number)) * (c.weight as number),
    0
  );
  const total = round1(raw);
  // Grade from the rounded total so it always agrees with what is displayed
  const grade = filled === columns.length && !invalid && max > 0 ? computeGrade(total, max) : null;
  return { filled, total, max, grade, invalid };
}
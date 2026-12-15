import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { BarChart3, RotateCcw } from "lucide-react";
import { attendanceFilterSchema, type AttendanceFilterValues } from "../../schemas";
import type { ClassOption } from "../../types";
import type { TermOption } from "../../types/summary";
import SubmitButton from "@/shared/ui/SubmitButton";

interface Source<T> {
  options: T[];
  isLoading: boolean;
  isError: boolean;
}

interface Props {
  classes: Source<ClassOption>;
  terms: Source<TermOption>;
  onSubmit: (values: AttendanceFilterValues) => void;
  onReset: () => void;
  isLoading: boolean;
}

const placeholder = (s: Source<unknown>, noun: string, idle: string) =>
  s.isLoading ? `Loading ${noun}…` : s.isError ? `Could not load ${noun}` : s.options.length === 0 ? `No ${noun}` : idle;

export default function AttendanceFilterForm({ classes, terms, onSubmit, onReset, isLoading }: Props) {
  const { register, handleSubmit, reset, getValues, setValue, formState: { errors } } = useForm<AttendanceFilterValues>({
    resolver: zodResolver(attendanceFilterSchema),
    defaultValues: { classId: "", termId: "" },
  });

  const activeTermId = terms.options.find((t) => t.isActive)?.value ?? "";

  // Preselect the active term once terms arrive, without overriding a user's choice.
  useEffect(() => {
    if (activeTermId && !getValues("termId")) setValue("termId", activeTermId);
  }, [activeTermId, getValues, setValue]);

  const handleReset = () => {
    reset({ classId: "", termId: activeTermId });
    onReset();
  };

  return (
    <div className="bg-white rounded-2xl card-shadow p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-blue-50 flex-center">
            <BarChart3 size={16} className="text-brand-primary" />
          </span>
          <h2 className="section-title">Attendance Filters</h2>
        </div>
        <button type="button" onClick={handleReset} className="flex items-center gap-1.5 text-body-small text-text-secondary hover:text-brand-primary transition-colors">
          <RotateCcw size={14} /> Reset
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-wrap items-end gap-4">
        <Field label="Class">
          <select {...register("classId")} disabled={classes.isLoading || classes.options.length === 0} className="select-field min-w-[240px] disabled:opacity-60">
            <option value="">{placeholder(classes, "classes", "Select class")}</option>
            {classes.options.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
          {errors.classId && <p className="text-xs text-danger mt-1">{errors.classId.message}</p>}
        </Field>

        <Field label="Term">
          <select {...register("termId")} disabled={terms.isLoading || terms.options.length === 0} className="select-field min-w-[200px] disabled:opacity-60">
            <option value="">{placeholder(terms, "terms", "Select term")}</option>
            {terms.options.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          {errors.termId && <p className="text-xs text-danger mt-1">{errors.termId.message}</p>}
        </Field>

        <SubmitButton label="Load Summary" isLoading={isLoading} />
      </form>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-label mb-1.5">{label}</label>
      {children}
    </div>
  );
}
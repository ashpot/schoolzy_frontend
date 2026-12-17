import { useFormContext } from "react-hook-form";
import { CalendarDays, ClipboardCheck, Lock } from "lucide-react";
import SubmitButton from "@/shared/ui/SubmitButton";
import { formatLongDate } from "../../utils/attendanceMapper";
import type { LoadAttendanceValues } from "../../schemas";
import type { ClassOption } from "../../../my-classes/types";

interface Props {
  options: ClassOption[];
  optionsLoading: boolean;
  optionsError: boolean;
  isLoading: boolean;
  locked: boolean;
  date: string;
  error?: string;
  onSubmit: (e?: React.BaseSyntheticEvent) => void;
  onChangeClass: () => void;
}

export default function AttendanceSetupForm({
  options, optionsLoading, optionsError, isLoading, locked, date, error, onSubmit, onChangeClass,
}: Props) {
  const { register, formState: { errors } } = useFormContext<LoadAttendanceValues>();

  const placeholder = optionsLoading
    ? "Loading classes…"
    : optionsError
      ? "Could not load classes"
      : options.length === 0
        ? "No classes assigned"
        : "Select class";

  return (
    <div className="bg-white rounded-2xl card-shadow p-6">
      <div className="flex items-center gap-2 mb-5">
        <span className="w-8 h-8 rounded-lg bg-blue-50 flex-center">
          <ClipboardCheck size={16} className="text-brand-primary" />
        </span>
        <h2 className="section-title">Attendance Setup</h2>
      </div>

      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-label mb-1.5">Class</label>
          <select
            {...register("classGroup")}
            disabled={locked || optionsLoading || options.length === 0}
            className="select-field w-full disabled:opacity-60"
          >
            <option value="">{placeholder}</option>
            {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          {errors.classGroup && <p className="text-xs text-danger mt-1">{errors.classGroup.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-label mb-1.5">Date</label>
          <div className="flex items-center gap-2 px-3 py-2.5 text-sm rounded-xl border border-border-line02 bg-bg-input text-text-secondary">
            <CalendarDays size={14} className="text-text-muted" />
            <span className="flex-1">{formatLongDate(date)}</span>
            <Lock size={12} className="text-text-muted" />
          </div>
        </div>

        {error && <p className="text-xs text-danger">{error}</p>}

        {locked ? (
          <button
            type="button"
            onClick={onChangeClass}
            className="w-full px-4 py-2.5 text-sm rounded-xl border border-border-line02 text-text-secondary hover:border-brand-primary hover:text-brand-primary transition-colors"
          >
            Change class
          </button>
        ) : (
          <SubmitButton label="Load Students" isLoading={isLoading} />
        )}
      </form>
    </div>
  );
}
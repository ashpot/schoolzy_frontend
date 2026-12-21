import type { AttendanceStatus } from "../../types/attendance";

type Marked = Exclude<AttendanceStatus, "unmarked">;

const OPTIONS: { value: Marked; label: string; on: string }[] = [
  { value: "present", label: "Present", on: "bg-green-500 border-green-500 text-white" },
  { value: "absent", label: "Absent", on: "bg-danger border-danger text-white" },
  { value: "late", label: "Late", on: "bg-warning border-warning text-white" },
];

interface Props {
  status: AttendanceStatus;
  onChange: (status: Marked) => void;
}

export default function AttendanceStatusToggle({ status, onChange }: Props) {
  return (
    <div className="flex items-center gap-1.5">
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          aria-pressed={status === o.value}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
            status === o.value
              ? o.on
              : "border-border-line02 bg-bg-input text-text-secondary hover:border-brand-primary hover:text-brand-primary"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
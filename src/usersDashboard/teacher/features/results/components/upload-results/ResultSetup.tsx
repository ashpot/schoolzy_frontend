import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ClipboardList, Lock } from "lucide-react";
import FormSelect from "@/shared/ui/FormSelect";
import SubmitButton from "@/shared/ui/SubmitButton";
import Button from "@/shared/ui/Button";
import { resultSetupSchema, type ResultSetupValues } from "../../schemas/uploadResults";
import { useResultSetupOptions } from "../../hooks/useScoresheet";
import type { ScoresheetSetup } from "../../types/uploadResults";

interface Props {
  setup: ScoresheetSetup | null; // non-null = a sheet is loaded and the form is locked
  isLoading: boolean;
  error?: string;
  onLoad: (values: ResultSetupValues) => void;
  onChangeSetup: () => void;
}

export default function ResultSetup({ setup, isLoading, error, onLoad, onChangeSetup }: Props) {
  const locked = !!setup;
  const { register, handleSubmit, watch, reset, setValue, getValues, formState: { errors } } =
    useForm<ResultSetupValues>({
      resolver: zodResolver(resultSetupSchema),
      defaultValues: { term: "", classGroup: "", subject: "" },
    });

  const classGroup = watch("classGroup");
  const opts = useResultSetupOptions(classGroup);
  const busy = isLoading || locked || opts.loading;

  // Show the values of a restored or loaded sheet while the form is locked
  useEffect(() => {
    if (setup) reset(setup);
  }, [setup, reset]);

  // Pre-select the active term once terms arrive
  useEffect(() => {
    if (!setup && opts.activeTermId && !getValues("term")) setValue("term", opts.activeTermId);
  }, [opts.activeTermId, setup, getValues, setValue]);

  const groupPlaceholder = opts.loading
    ? "Loading classes…"
    : opts.error
      ? "Could not load classes"
      : opts.groupOptions.length === 0
        ? "No classes assigned"
        : "Select class group";

  return (
    <div className="bg-white rounded-2xl card-shadow p-6">
      <div className="flex items-center gap-2 mb-5">
        <div className="w-8 h-8 rounded-lg bg-blue-50 flex-center">
          <ClipboardList size={16} className="text-brand-primary" />
        </div>
        <h2 className="section-title">Result Setup</h2>
      </div>

      <form onSubmit={handleSubmit((v) => onLoad(v))} noValidate className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormSelect
            label="Term *"
            placeholder="Select term"
            options={opts.termOptions}
            error={errors.term?.message}
            isLoading={busy}
            {...register("term")}
          />
          <FormSelect
            label="Class Group *"
            placeholder={groupPlaceholder}
            options={opts.groupOptions}
            error={errors.classGroup?.message}
            isLoading={busy}
            {...register("classGroup", { onChange: () => setValue("subject", "") })}
          />
          <FormSelect
            label="Subject *"
            placeholder={classGroup ? "Select subject" : "Select a class group first"}
            options={opts.subjectOptions}
            error={errors.subject?.message}
            isLoading={busy}
            {...register("subject")}
          />
        </div>

        <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-gray-50 border border-border-line02 text-xs text-text-secondary">
          <span className="mt-0.5 shrink-0">ⓘ</span>
          <span>
            You can only enter results for the classes and subjects assigned to you. Each score is out of its
            assessment's maximum and counts toward the term total by its percentage. Totals and grades are previews.
            Use <strong className="text-text-primary">Enter</strong> to move down a column and{" "}
            <strong className="text-text-primary">Tab</strong> to move across.
          </span>
        </div>

        {error && <p className="text-xs text-danger">{error}</p>}

        {locked ? (
          <div className="flex items-center gap-3 flex-wrap">
            <Button type="button" variant="outline" size="md" leftIcon={<Lock size={14} />} onClick={onChangeSetup}>
              Change setup
            </Button>
            <span className="text-xs text-text-muted">Setup is locked while you enter scores</span>
          </div>
        ) : (
          <SubmitButton label="Load Scoresheet" isLoading={isLoading} className="sm:w-56" />
        )}
      </form>
    </div>
  );
}
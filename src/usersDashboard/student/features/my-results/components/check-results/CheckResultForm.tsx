import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { BarChart3 } from "lucide-react";
import { checkResultSchema, type CheckResultValues } from "../../schemas";
import type { TermOption } from "../../types";
import FormHeader from "@/shared/ui/FormHeader";
import FormSelect from "@/shared/ui/FormSelect";
import SubmitButton from "@/shared/ui/SubmitButton";

interface Props {
  terms: TermOption[];
  termsLoading: boolean;
  termsError: boolean;
  onCheck: (values: CheckResultValues) => void;
  isLoading: boolean;
}

export default function CheckResultForm({ terms, termsLoading, termsError, onCheck, isLoading }: Props) {
  const { control, handleSubmit, getValues, setValue, formState: { errors } } = useForm<CheckResultValues>({
    resolver: zodResolver(checkResultSchema),
    defaultValues: { term: "" },
  });

  const activeId = terms.find((t) => t.isActive)?.value ?? "";
  useEffect(() => {
    if (activeId && !getValues("term")) setValue("term", activeId);
  }, [activeId, getValues, setValue]);

  const placeholder = termsLoading ? "Loading terms…" : termsError ? "Could not load terms" : terms.length === 0 ? "No terms" : "Choose term";

  return (
    <div className="bg-white rounded-2xl card-shadow p-6">
      <FormHeader icon={BarChart3} title="Check Result" />
      <p className="text-body-small text-text-secondary mt-1 mb-5">Select a term to view your result sheet.</p>

      <form
        onSubmit={handleSubmit(onCheck)}
        noValidate
        className="grid grid-cols-1 sm:grid-cols-[minmax(0,320px)_auto] gap-4 items-start"
      >
        <Controller
          control={control}
          name="term"
          render={({ field }) => (
            <FormSelect
              label="Select Term"
              placeholder={placeholder}
              options={terms.map(({ value, label }) => ({ value, label }))}
              error={errors.term?.message}
              isLoading={isLoading || termsLoading}
              {...field}
            />
          )}
        />
        <div className="sm:pt-[26px]">
          <SubmitButton label="Check Result" isLoading={isLoading} className="w-full sm:w-48" />
        </div>
      </form>
    </div>
  );
}
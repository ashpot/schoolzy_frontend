import { useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import Button from "@/shared/ui/Button";
import FormInput from "@/shared/ui/FormInput";
import SubmitButton from "@/shared/ui/SubmitButton";
import ModalShell from "@/usersDashboard/super-admin/features/schools/components/all-schools/ModalShell";
import { useSavePlanLive } from "../../hooks/usePlans";
import { planFormSchema, type PlanFormValues } from "../../schemas/plans";
import type { PlanRecord } from "../../types/plans";
import { TOGGLE_FEATURES } from "../../utils/planFeatures";
import { PLAN_FORM_DEFAULTS, buildPlanPayload, planToForm } from "../../utils/planForm";

interface PlanFormModalProps {
  plan: PlanRecord | null; // null = create
  onClose: () => void;
}

export default function PlanFormModal({ plan, onClose }: PlanFormModalProps) {
  const titleId = useId();
  const editing = plan !== null;

  const { register, handleSubmit, watch, formState: { errors } } = useForm<PlanFormValues>({
    resolver: zodResolver(planFormSchema),
    defaultValues: plan ? planToForm(plan) : PLAN_FORM_DEFAULTS,
  });
  const mutation = useSavePlanLive();
  const busy = mutation.isPending;
  const active = watch("active");

  const onSubmit = (values: PlanFormValues) => {
    // TODO: Replace with actual API call (live: POST platform/plans/ or PUT platform/plans/<id>/)
    mutation.mutate({ id: plan?.id, payload: buildPlanPayload(values, plan ?? undefined) }, { onSuccess: onClose });
  };

  return (
    <ModalShell onClose={onClose} labelledBy={titleId} widthClass="max-w-2xl" closeOnBackdrop={false}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="font-jakarta text-2xl font-semibold text-text-primary">
            {editing ? "Edit Subscription Plan" : "Create Subscription Plan"}
          </h2>
          <button type="button" aria-label="Close" onClick={onClose} className="rounded-lg p-2 text-text-muted hover:bg-sa-gray-soft hover:text-text-primary">
            <X size={20} />
          </button>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <FormInput label="Plan Name" placeholder="e.g. Professional" autoComplete="off" error={errors.name?.message} isLoading={busy} {...register("name")} />
          </div>
          <div className="sm:col-span-2">
            <FormInput label="Price per month (₦)" inputMode="decimal" placeholder="e.g. 25000" autoComplete="off" error={errors.price?.message} isLoading={busy} {...register("price")} />
          </div>
          <FormInput label="Student limit" inputMode="numeric" placeholder="Blank = unlimited" autoComplete="off" error={errors.studentsLimit?.message} isLoading={busy} {...register("studentsLimit")} />
          <FormInput label="Staff limit" inputMode="numeric" placeholder="Blank = unlimited" autoComplete="off" error={errors.staffLimit?.message} isLoading={busy} {...register("staffLimit")} />
        </div>

        <fieldset className="mt-6">
          <legend className="mb-3 text-sm font-medium text-label">Included Features</legend>
          <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
            {TOGGLE_FEATURES.map((f) => (
              <label key={f.key} className="flex cursor-pointer items-center gap-2.5 text-sm text-text-primary">
                <input type="checkbox" value={f.key} className="h-4 w-4 rounded border-border-line03 accent-brand-primary" {...register("features")} />
                {f.label}
              </label>
            ))}
          </div>
        </fieldset>

        {!editing && (
          <div className="mt-6 flex items-center gap-3">
            <span className="text-sm text-text-secondary">Status:</span>
            <label className="flex cursor-pointer items-center gap-3">
              <input type="checkbox" className="peer sr-only" {...register("active")} />
              <span className="relative h-6 w-11 rounded-full bg-sa-gray-line transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:bg-sa-green-icon peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-primary/40" />
              <span className="text-sm font-medium text-text-primary">{active ? "Active" : "Inactive"}</span>
            </label>
          </div>
        )}

        {mutation.isError && (
          <p role="alert" className="mt-4 rounded-xl bg-sa-red-soft px-4 py-3 text-sm text-sa-red-text">
            {mutation.error.message}
          </p>
        )}

        <div className="mt-8 grid grid-cols-2 gap-4">
          <Button type="button" variant="outline" onClick={onClose} disabled={busy}>Cancel</Button>
          <SubmitButton label={editing ? "Save Changes" : "Create Plan"} isLoading={busy} />
        </div>
      </form>
    </ModalShell>
  );
}
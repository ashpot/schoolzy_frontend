import { useId, type FormEvent } from "react";
import { PowerOff } from "lucide-react";
import { cn } from "@/shared/utils/cn";
import Button from "@/shared/ui/Button";
import SubmitButton from "@/shared/ui/SubmitButton";
import { toneIconTile } from "@/usersDashboard/super-admin/shared/utils/tones";
import ModalShell from "@/usersDashboard/super-admin/features/schools/components/all-schools/ModalShell";
import { useSetPlanActive } from "../../hooks/usePlans";
import type { PlanRecord } from "../../types/plans";

interface PlanConfirmModalProps {
  plan: PlanRecord;
  onClose: () => void;
}

export default function PlanConfirmModal({ plan, onClose }: PlanConfirmModalProps) {
  const titleId = useId();
  const mutation = useSetPlanActive();

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    mutation.mutate({ id: plan.id, active: false }, { onSuccess: onClose });
  };

  return (
    <ModalShell onClose={onClose} labelledBy={titleId} widthClass="max-w-md">
      <form onSubmit={onSubmit} noValidate className="p-8">
        <span className={cn("flex-center h-14 w-14 rounded-2xl", toneIconTile.amber)}>
          <PowerOff size={24} aria-hidden />
        </span>
        <h2 id={titleId} className="mt-5 font-jakarta text-xl font-semibold text-text-primary">Deactivate plan?</h2>
        <p className="mt-2 text-sm text-text-secondary">
          <strong>{plan.name}</strong> will be marked inactive and stay in the list. You can activate it again at any time.
        </p>

        {mutation.isError && (
          <p role="alert" className="mt-4 rounded-xl bg-sa-red-soft px-4 py-3 text-sm text-sa-red-text">
            {mutation.error.message}
          </p>
        )}

        <div className="mt-6 grid grid-cols-2 gap-4">
          <Button type="button" variant="outline" onClick={onClose} disabled={mutation.isPending}>Cancel</Button>
          <SubmitButton label="Deactivate" isLoading={mutation.isPending} className="bg-danger hover:bg-danger/90" />
        </div>
      </form>
    </ModalShell>
  );
}
import { useId, useMemo, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { KeyRound, Trash2, UserCheck, UserX, type LucideIcon } from "lucide-react";
import { cn } from "@/shared/utils/cn";
import Button from "@/shared/ui/Button";
import FormInput from "@/shared/ui/FormInput";
import SubmitButton from "@/shared/ui/SubmitButton";
import { toneIconTile, type Tone } from "@/usersDashboard/super-admin/shared/utils/tones";
import ModalShell from "@/usersDashboard/super-admin/features/schools/components/all-schools/ModalShell";
import { useUserAction } from "../../hooks/useUserActions";
import type { ConfirmUserAction, PlatformUser } from "../../types";

interface Copy {
  title: string;
  confirmLabel: string;
  icon: LucideIcon;
  tone: Tone;
  destructive: boolean;
  requireName: boolean;
  body: (u: PlatformUser) => ReactNode;
}

const COPY: Record<ConfirmUserAction, Copy> = {
  reset: {
    title: "Reset password?",
    confirmLabel: "Send Reset Link",
    icon: KeyRound,
    tone: "amber",
    destructive: false,
    requireName: false,
    body: (u) =>
      u.email ? (
        <>A password reset link will be emailed to <strong>{u.email}</strong>.</>
      ) : (
        <><strong>{u.name}</strong> has no email address on file, so a reset link can&apos;t be sent.</>
      ),
  },
  deactivate: {
    title: "Deactivate account?",
    confirmLabel: "Deactivate",
    icon: UserX,
    tone: "red",
    destructive: true,
    requireName: false,
    body: (u) => <><strong>{u.name}</strong> will be locked out and unable to sign in until the account is activated again.</>,
  },
  activate: {
    title: "Activate account?",
    confirmLabel: "Activate",
    icon: UserCheck,
    tone: "green",
    destructive: false,
    requireName: false,
    body: (u) => <><strong>{u.name}</strong> will be unlocked and able to sign in again.</>,
  },
  delete: {
    title: "Delete user?",
    confirmLabel: "Delete User",
    icon: Trash2,
    tone: "red",
    destructive: true,
    requireName: true,
    body: (u) => <>This permanently deletes <strong>{u.name}</strong> from {u.school}. This cannot be undone.</>,
  },
};

interface FormValues {
  confirmName: string;
}

interface UserActionModalProps {
  action: ConfirmUserAction;
  user: PlatformUser;
  onClose: () => void;
}

export default function UserActionModal({ action, user, onClose }: UserActionModalProps) {
  const titleId = useId();
  const copy = COPY[action];
  const Icon = copy.icon;
  const mutation = useUserAction();

  // Deleting requires typing the exact username. One schema shape for every action.
  const schema = useMemo(
    () =>
      z.object({
        confirmName: z
          .string()
          .refine((v) => !copy.requireName || v.trim() === user.username, "Type the username exactly to confirm"),
      }),
    [copy.requireName, user.username]
  );

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { confirmName: "" },
  });

  const onSubmit = () => {
    mutation.mutate({ user, action }, { onSuccess: onClose });
  };

  return (
    <ModalShell onClose={onClose} labelledBy={titleId} widthClass="max-w-md">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="p-8">
        <span className={cn("flex-center h-14 w-14 rounded-2xl", toneIconTile[copy.tone])}>
          <Icon size={24} aria-hidden />
        </span>
        <h2 id={titleId} className="mt-5 font-jakarta text-xl font-semibold text-text-primary">{copy.title}</h2>
        <p className="mt-2 text-sm text-text-secondary">{copy.body(user)}</p>

        {copy.requireName && (
          <div className="mt-5">
            <FormInput
              label={`Type "${user.username}" to confirm`}
              autoComplete="off"
              error={errors.confirmName?.message}
              isLoading={mutation.isPending}
              {...register("confirmName")}
            />
          </div>
        )}

        {mutation.isError && (
          <p role="alert" className="mt-4 rounded-xl bg-sa-red-soft px-4 py-3 text-sm text-sa-red-text">
            {mutation.error.message}
          </p>
        )}

        <div className="mt-6 grid grid-cols-2 gap-4">
          <Button type="button" variant="outline" onClick={onClose} disabled={mutation.isPending}>Cancel</Button>
          <SubmitButton
            label={copy.confirmLabel}
            isLoading={mutation.isPending}
            className={copy.destructive ? "bg-danger hover:bg-danger/90" : undefined}
          />
        </div>
      </form>
    </ModalShell>
  );
}
import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ExternalLink, LogIn } from "lucide-react";
import Button from "@/shared/ui/Button";
import SubmitButton from "@/shared/ui/SubmitButton";
import ModalShell from "@/usersDashboard/super-admin/features/schools/components/all-schools/ModalShell";
import { useEndImpersonation, useLoginAs } from "../../hooks/useUserActions";
import { loginAsSchema, type LoginAsValues } from "../../schemas";
import type { ImpersonationSession, PlatformUser } from "../../types";
import { openSchoolSite } from "../../utils/impersonation";
import { formatDateTime } from "../../utils/userFormat";

export default function LoginAsModal({ user, onClose }: { user: PlatformUser; onClose: () => void }) {
  const titleId = useId();
  const login = useLoginAs();
  const end = useEndImpersonation();
  const [session, setSession] = useState<ImpersonationSession | null>(null);
  const [openError, setOpenError] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginAsValues>({
    resolver: zodResolver(loginAsSchema),
    defaultValues: { reason: "" },
  });

  const onSubmit = ({ reason }: LoginAsValues) => {
    login.mutate({ user, reason }, { onSuccess: setSession });
  };

  const open = () => {
    if (!session?.token) return;
    const ok = openSchoolSite(session.domain, session.token, session.sessionUuid);
    setOpenError(!ok);
    if (ok) setSession({ ...session, token: null }); // one-time token: drop it once used
  };

  const endSession = () => {
    if (session) end.mutate(session.sessionUuid, { onSuccess: onClose });
  };

  return (
    <ModalShell onClose={onClose} labelledBy={titleId} widthClass="max-w-md" closeOnBackdrop={!session}>
      <div className="p-8">
        <span className="flex-center h-14 w-14 rounded-2xl bg-sa-blue-soft text-sa-blue-icon">
          <LogIn size={24} aria-hidden />
        </span>

        {!session ? (
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <h2 id={titleId} className="mt-5 font-jakarta text-xl font-semibold text-text-primary">Login as this user?</h2>
            <p className="mt-2 text-sm text-text-secondary">
              You will sign in as <strong>{user.name}</strong> at {user.school}. This is logged with your reason and should only be used for support.
            </p>
            <label htmlFor="sa-login-reason" className="mb-1.5 mt-5 block text-sm font-medium text-label">Reason *</label>
            <textarea
              id="sa-login-reason"
              rows={3}
              disabled={login.isPending}
              placeholder="e.g. Investigating a login issue reported by the school."
              aria-invalid={Boolean(errors.reason)}
              className="w-full resize-none rounded-xl border border-border-line02 bg-bg-input px-4 py-3 text-sm focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20 disabled:opacity-60"
              {...register("reason")}
            />
            {errors.reason && <p role="alert" className="mt-1 text-xs text-danger">{errors.reason.message}</p>}
            {login.isError && (
              <p role="alert" className="mt-4 rounded-xl bg-sa-red-soft px-4 py-3 text-sm text-sa-red-text">{login.error.message}</p>
            )}
            <div className="mt-6 grid grid-cols-2 gap-4">
              <Button type="button" variant="outline" onClick={onClose} disabled={login.isPending}>Cancel</Button>
              <SubmitButton label="Start Session" isLoading={login.isPending} />
            </div>
          </form>
        ) : (
          <div>
            <h2 id={titleId} className="mt-5 font-jakarta text-xl font-semibold text-text-primary">Session ready</h2>
            <p className="mt-2 text-sm text-text-secondary">
              Impersonating <strong>{session.userName}</strong> on {session.domain}. Expires {formatDateTime(session.expiresAt)}.
            </p>
            <p className="mt-3 rounded-xl bg-sa-blue-soft px-4 py-3 text-xs text-sa-blue-text">
              The link works once. End the session when you are done, otherwise it stays open until it expires.
            </p>
            {openError && <p role="alert" className="mt-3 text-sm text-danger">That school address isn&apos;t a Schoolzy domain, so it was not opened.</p>}
            {end.isError && <p role="alert" className="mt-3 text-sm text-danger">{end.error.message}</p>}
            <div className="mt-6 grid grid-cols-2 gap-4">
              <Button type="button" variant="outline" onClick={endSession} disabled={end.isPending}>
                {end.isPending ? "Ending…" : "End Session"}
              </Button>
              <Button type="button" variant="primary" rightIcon={<ExternalLink size={16} />} onClick={open} disabled={!session.token}>
                {session.token ? "Open School" : "Opened"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </ModalShell>
  );
}
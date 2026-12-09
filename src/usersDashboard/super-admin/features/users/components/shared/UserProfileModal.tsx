import { useId, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/shared/utils/cn";
import StatusBadge from "@/usersDashboard/super-admin/shared/components/StatusBadge";
import ModalShell from "@/usersDashboard/super-admin/features/schools/components/all-schools/ModalShell";
import { useUserProfile } from "../../hooks/useUserActions";
import type { PlatformUser } from "../../types";
import { KIND_LABEL, avatarClass, formatDate, formatDateTime, initials, statusTone } from "../../utils/userFormat";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <dt className="text-sm text-text-secondary">{label}</dt>
      <dd className="text-right text-sm font-semibold text-text-primary">{children}</dd>
    </div>
  );
}

export default function UserProfileModal({ user: row, onClose }: { user: PlatformUser; onClose: () => void }) {
  const titleId = useId();
  const { data, isFetching, isError, error } = useUserProfile(row);
  const user = data ?? row; // the row shows instantly; the fresh profile replaces it

  return (
    <ModalShell onClose={onClose} labelledBy={titleId} widthClass="max-w-md">
      <div className="p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className={cn("flex-center h-14 w-14 shrink-0 rounded-full text-lg font-semibold text-white", avatarClass(user.name))}>
              {initials(user.name)}
            </span>
            <div>
              <h2 id={titleId} className="font-jakarta text-lg font-semibold text-text-primary">{user.name}</h2>
              <p className="text-sm text-text-muted">{KIND_LABEL[user.kind]}</p>
            </div>
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="rounded-lg p-2 text-text-muted hover:bg-sa-gray-soft hover:text-text-primary">
            <X size={20} />
          </button>
        </div>

        {isFetching && !data && <p className="mt-3 text-xs text-text-muted" aria-live="polite">Loading latest details…</p>}
        {isError && (
          <p role="alert" className="mt-3 rounded-xl bg-sa-red-soft px-4 py-2 text-xs text-sa-red-text">
            Couldn&apos;t load the latest details ({error.message}). Showing what the list has.
          </p>
        )}

        <dl className="mt-4 divide-y divide-border-line02">
          <Row label="Username">{user.username}</Row>
          <Row label="Email">{user.email || "—"}</Row>
          <Row label="Phone">{user.phone ?? "—"}</Row>
          <Row label="School">{user.school}</Row>
          <Row label="School Plan">{user.plan ?? "No plan"}</Row>
          <Row label="Location">{user.location ?? "—"}</Row>
          <Row label="Status"><StatusBadge label={user.status} tone={statusTone[user.status]} /></Row>
          <Row label="Last Login">{formatDateTime(user.lastLogin)}</Row>
          <Row label="Joined">{formatDate(user.createdAt)}</Row>
        </dl>
      </div>
    </ModalShell>
  );
}
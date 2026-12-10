import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { staggerContainer } from "../../animations/variants";
import { fetchAllUsers } from "../../hooks/fetchUsers";
import { useUserFilters } from "../../hooks/useUserFilters";
import { useUsers } from "../../hooks/useUsers";
import { exportUsersCsv } from "../../utils/exportUsers";
import type { ConfirmUserAction, PlatformUser, UserAction, UsersPageConfig, UsersQuery } from "../../types";
import InviteAdminModal from "../school-admins/InviteAdminModal";
import LoginAsModal from "./LoginAsModal";
import SendEmailModal from "./SendEmailModal";
import UserActionModal from "./UserActionModal";
import UserProfileModal from "./UserProfileModal";
import UserStatCard from "./UserStatCard";
import UsersTable from "./UsersTable";
import UsersToolbar from "./UsersToolbar";

const NONE: PlatformUser[] = [];
const CONFIRM_ACTIONS: UserAction[] = ["reset", "deactivate", "activate", "delete"];

export default function UsersListPage({ config }: { config: UsersPageConfig }) {
  const f = useUserFilters();
  const { reset, setPage } = f;

  const query = useMemo<UsersQuery>(
    () => ({ kind: config.kind, search: f.debouncedSearch, school: f.school, status: f.status, page: f.page, pageSize: config.pageSize }),
    [config.kind, config.pageSize, f.debouncedSearch, f.school, f.status, f.page]
  );
  const { data, isLoading, isError, refetch } = useUsers(query);

  const rows = data?.users ?? NONE;
  const totalPages = Math.max(1, data?.totalPages ?? 1);
  const from = rows.length ? (f.page - 1) * config.pageSize + 1 : 0;

  // Switching between Teachers/Students/... starts with clean filters.
  useEffect(() => reset(), [config.kind, reset]);
  // If the last page disappears (after a search or a delete), step back to a real page.
  useEffect(() => {
    if (data && f.page > totalPages) setPage(totalPages);
  }, [data, f.page, totalPages, setPage]);

  const [target, setTarget] = useState<{ action: UserAction; user: PlatformUser } | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState(false);
  const close = () => setTarget(null);

  const onExport = async () => {
    setExporting(true);
    setExportError(false);
    try {
      exportUsersCsv(config.kind, await fetchAllUsers(query));
    } catch {
      setExportError(true);
    } finally {
      setExporting(false);
    }
  };

  const stats = data ? config.stats(data.summary) : [];
  const confirmTarget = target && CONFIRM_ACTIONS.includes(target.action) ? target : null;

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="dashboard-p space-y-6">
      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4" aria-busy="true">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-[130px] animate-pulse rounded-3xl bg-sa-gray-soft" />
          ))}
        </div>
      ) : (
        <motion.div variants={staggerContainer} className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((s) => (
            <UserStatCard key={s.key} stat={s} />
          ))}
        </motion.div>
      )}

      <UsersToolbar
        searchPlaceholder={config.searchPlaceholder}
        search={f.search}
        onSearch={f.setSearch}
        schools={data?.schools ?? []}
        school={f.school}
        onSchool={f.setSchool}
        status={f.status}
        onStatus={f.setStatus}
        onExport={onExport}
        exportDisabled={rows.length === 0}
        exporting={exporting}
        onInvite={config.canInvite ? () => setInviteOpen(true) : undefined}
      />
      {exportError && (
        <p role="alert" className="rounded-xl bg-sa-red-soft px-4 py-3 text-sm text-sa-red-text">
          Export failed. Check your connection and try again.
        </p>
      )}

      <UsersTable
        columns={config.columns}
        rows={rows}
        minWidth={config.minTableWidth}
        noun={config.noun}
        canEmail={config.canEmail}
        isLoading={isLoading}
        isError={isError}
        onRetry={() => refetch()}
        onAction={(action, user) => setTarget({ action, user })}
        hasFilters={f.hasFilters}
        pageKey={f.pageKey}
        page={Math.min(f.page, totalPages)}
        totalPages={totalPages}
        total={data?.total ?? 0}
        from={from}
        to={from ? from + rows.length - 1 : 0}
        onPage={f.setPage}
      />

      <AnimatePresence>
        {target?.action === "view" && <UserProfileModal key={`v-${target.user.id}`} user={target.user} onClose={close} />}
      </AnimatePresence>
      <AnimatePresence>
        {target?.action === "login" && <LoginAsModal key={`l-${target.user.id}`} user={target.user} onClose={close} />}
      </AnimatePresence>
      <AnimatePresence>
        {target?.action === "email" && <SendEmailModal key={`e-${target.user.id}`} user={target.user} onClose={close} />}
      </AnimatePresence>
      <AnimatePresence>
        {confirmTarget && (
          <UserActionModal
            key={`${confirmTarget.action}-${confirmTarget.user.id}`}
            action={confirmTarget.action as ConfirmUserAction}
            user={confirmTarget.user}
            onClose={close}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {inviteOpen && <InviteAdminModal key="invite" onClose={() => setInviteOpen(false)} />}
      </AnimatePresence>
    </motion.div>
  );
}
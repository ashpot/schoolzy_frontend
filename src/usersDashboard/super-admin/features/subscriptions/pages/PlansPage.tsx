import { useDeferredValue, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Clock, CreditCard, Plus, TrendingUp } from "lucide-react";
import Button from "@/shared/ui/Button";
import { fadeUp, staggerContainer } from "../animations/variants";
import { usePlansLive, useSetPlanActive } from "../hooks/usePlans";
import type { PlanMenuKey, SubStat } from "../types";
import type { PlanRecord } from "../types/plans";
import { exportCsv } from "../utils/exportCsv";
import { formatCompactNaira } from "../utils/format";
import PlanCard from "../components/plans/PlanCard";
import PlanConfirmModal from "../components/plans/PlanConfirmModal";
import PlanFormModal from "../components/plans/PlanFormModal";
import StatGrid from "../components/shared/StatGrid";
import SubToolbar from "../components/shared/SubToolbar";
import { UsersEmpty, UsersError } from "@/usersDashboard/super-admin/features/users/components/shared/UsersTableStates";

const NONE: PlanRecord[] = [];
const limitText = (limit: number | null | undefined) => (limit == null ? "Unlimited" : limit);

export default function PlansPage() {
  const query = usePlansLive();
  const setActive = useSetPlanActive();
  const [params, setParams] = useSearchParams();

  const plans = query.data?.plans ?? NONE;
  const summary = query.data?.summary;
  const [search, setSearch] = useState("");
  const deferred = useDeferredValue(search);
  // The dashboard's "Create Subscription Plan" shortcut opens the modal via ?create=1
  const [editor, setEditor] = useState<{ plan: PlanRecord | null } | null>(params.get("create") === "1" ? { plan: null } : null);
  const [confirm, setConfirm] = useState<PlanRecord | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const closeEditor = () => {
    setEditor(null);
    if (params.has("create")) {
      const next = new URLSearchParams(params);
      next.delete("create");
      setParams(next, { replace: true });
    }
  };

  const visible = useMemo(() => {
    const q = deferred.trim().toLowerCase();
    return plans.filter((p) => !q || p.name.toLowerCase().includes(q));
  }, [plans, deferred]);

  // All four cards come from the API summary (platform-wide).
  const stats = useMemo<SubStat[]>(
    () =>
      summary
        ? [
            { key: "total", icon: CreditCard, tone: "blue", label: "Total Plans", value: summary.total },
            { key: "active", icon: Check, tone: "green", label: "Active Plans", value: summary.active, hint: "Currently available" },
            { key: "trial", icon: Clock, tone: "amber", label: "Schools on Trial", value: summary.onTrial, hint: "Trial period" },
            { key: "mrr", icon: TrendingUp, tone: "purple", label: "Monthly Recurring Revenue", value: formatCompactNaira(summary.mrr), hint: "From active subscriptions" },
          ]
        : [],
    [summary]
  );

  const handleMenu = (plan: PlanRecord, key: PlanMenuKey) => {
    if (key === "edit") return setEditor({ plan });
    if (key === "deactivate") return setConfirm(plan);
    if (key === "activate") {
      setActionError(null);
      setActive.mutate({ id: plan.id, active: true }, { onError: (e) => setActionError(e.message) });
    }
  };

  const handleExport = () =>
    exportCsv(
      "plans",
      ["Plan", "Price per month (NGN)", "Students", "Staff", "Schools", "Status"],
      visible.map((p) => [
        p.name,
        p.price,
        limitText(p.features.students?.limit),
        limitText(p.features.staff?.limit),
        p.schools ?? "",
        p.active ? "Active" : "Inactive",
      ])
    );

  const isLoading = query.isLoading;

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="dashboard-p space-y-6">
      <StatGrid stats={stats} isLoading={isLoading} />

      <SubToolbar
        searchPlaceholder="Search plans..."
        search={search}
        onSearch={setSearch}
        onExport={handleExport}
        exportDisabled={visible.length === 0}
        action={
          <Button type="button" variant="primary" leftIcon={<Plus size={16} />} onClick={() => setEditor({ plan: null })}>
            Create Plan
          </Button>
        }
      />

      {actionError && (
        <p role="alert" className="rounded-xl bg-sa-red-soft px-4 py-3 text-sm text-sa-red-text">{actionError}</p>
      )}

      {query.isError ? (
        <div className="rounded-3xl border border-border-line02 bg-white"><UsersError onRetry={() => query.refetch()} /></div>
      ) : isLoading ? (
        <div className="grid gap-6 lg:grid-cols-3" aria-busy="true">
          {[0, 1, 2].map((i) => <div key={i} className="h-[460px] animate-pulse rounded-3xl bg-sa-gray-soft" />)}
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-3xl border border-border-line02 bg-white"><UsersEmpty noun="plans" filtered={Boolean(deferred.trim())} /></div>
      ) : (
        <motion.div variants={fadeUp} className="grid items-stretch gap-6 md:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence>
            {visible.map((p) => (
              <PlanCard key={p.id} plan={p} onMenu={(k) => handleMenu(p, k)} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <AnimatePresence>
        {editor && <PlanFormModal key={editor.plan?.id ?? "new"} plan={editor.plan} onClose={closeEditor} />}
      </AnimatePresence>
      <AnimatePresence>
        {confirm && <PlanConfirmModal key={confirm.id} plan={confirm} onClose={() => setConfirm(null)} />}
      </AnimatePresence>
    </motion.div>
  );
}
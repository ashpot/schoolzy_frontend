import { motion } from "framer-motion";
import { CheckCircle2, Pencil, Power, PowerOff, UserCog, Users } from "lucide-react";
import Button from "@/shared/ui/Button";
import { cn } from "@/shared/utils/cn";
import StatusBadge from "@/usersDashboard/super-admin/shared/components/StatusBadge";
import { fadeUp } from "../../animations/variants";
import type { PlanMenuKey } from "../../types";
import type { ApiFeature, PlanRecord } from "../../types/plans";
import { formatNaira, formatNumber } from "../../utils/format";
import type { MenuItem } from "../../utils/menus";
import { LIMIT_KEYS, featureLabel } from "../../utils/planFeatures";
import ActionMenu from "../shared/ActionMenu";

function menuFor(plan: PlanRecord): MenuItem<PlanMenuKey>[] {
  return [
    { key: "edit", label: "Edit Plan", icon: Pencil },
    plan.active
      ? { key: "deactivate", label: "Deactivate Plan", icon: PowerOff }
      : { key: "activate", label: "Activate Plan", icon: Power },
  ];
}

const limitLabel = (f: ApiFeature | undefined, noun: string) =>
  f?.limit == null ? `Unlimited ${noun}` : `${formatNumber(f.limit)} ${noun}`;

interface PlanCardProps {
  plan: PlanRecord;
  onMenu: (key: PlanMenuKey) => void;
}

export default function PlanCard({ plan, onMenu }: PlanCardProps) {
  const limits = [
    { icon: Users, text: limitLabel(plan.features.students, "Students") },
    { icon: UserCog, text: limitLabel(plan.features.staff, "Staff") },
  ];
  const included = Object.entries(plan.features)
    .filter(([key, f]) => f.enabled && !(LIMIT_KEYS as readonly string[]).includes(key))
    .map(([key]) => featureLabel(key));

  return (
    <motion.article
      variants={fadeUp}
      whileHover={{ y: -4 }}
      className={cn(
        "relative flex flex-col rounded-3xl border border-border-line02 bg-white p-8 transition-shadow hover:card-shadow",
        !plan.active && "opacity-75"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-jakarta text-2xl font-semibold text-text-primary">{plan.name}</h2>
        <ActionMenu label={`Actions for ${plan.name} plan`} items={menuFor(plan)} onSelect={onMenu} />
      </div>

      <p className="mt-6 font-lato text-[40px] font-bold leading-none text-text-primary">
        {formatNaira(plan.price)}
        <span className="ml-1 text-base font-normal text-text-muted">/mo</span>
      </p>

      <ul className="mt-6 space-y-3">
        {limits.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-3 text-sm text-text-primary">
            <Icon size={18} className="text-sa-blue-icon" aria-hidden /> {text}
          </li>
        ))}
      </ul>

      <hr className="my-6 border-border-line02" />

      <ul className="flex-1 space-y-3">
        {included.length === 0 && <li className="text-sm text-text-muted">No extra features.</li>}
        {included.map((f) => (
          <li key={f} className="flex items-center gap-3 text-sm text-text-primary">
            <CheckCircle2 size={18} className="shrink-0 text-sa-green-icon" aria-hidden /> {f}
          </li>
        ))}
      </ul>

      <div className="mt-8 flex items-center justify-between gap-3 border-t border-border-line02 pt-5">
        <div className="flex items-center gap-3">
          <StatusBadge label={plan.active ? "Active" : "Inactive"} tone={plan.active ? "green" : "gray"} />
          <span className="text-sm text-text-muted">
            {plan.schools == null ? "—" : formatNumber(plan.schools)} schools
          </span>
        </div>
        <Button type="button" variant="outline" size="sm" leftIcon={<Pencil size={14} />} onClick={() => onMenu("edit")}>
          Edit
        </Button>
      </div>
    </motion.article>
  );
}
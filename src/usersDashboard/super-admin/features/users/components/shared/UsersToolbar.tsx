import { motion } from "framer-motion";
import { ChevronDown, Download, Loader2, Plus, Search } from "lucide-react";
import Button from "@/shared/ui/Button";
import { fadeUp } from "../../animations/variants";
import type { SchoolOption, UserStatusFilter } from "../../types";

interface UsersToolbarProps {
  searchPlaceholder: string;
  search: string;
  onSearch: (v: string) => void;
  schools: SchoolOption[];
  school: string;
  onSchool: (v: string) => void;
  status: UserStatusFilter;
  onStatus: (v: UserStatusFilter) => void;
  onExport: () => void;
  exportDisabled: boolean;
  exporting: boolean;
  onInvite?: () => void;
}

const select =
  "select-field appearance-none pr-10";

export default function UsersToolbar(p: UsersToolbarProps) {
  return (
    <motion.div variants={fadeUp} className="space-y-4 rounded-3xl border border-border-line02 bg-white p-5">
      <div className="relative">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden />
        <input
          type="search"
          value={p.search}
          onChange={(e) => p.onSearch(e.target.value)}
          placeholder={p.searchPlaceholder}
          aria-label={p.searchPlaceholder}
          autoComplete="off"
          className="w-full rounded-xl border border-border-line02 bg-bg-input py-3 pl-11 pr-4 text-sm focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
        />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-3 text-sm font-medium text-text-secondary">
          <span>School</span>
          <span className="relative">
            <select value={p.school} onChange={(e) => p.onSchool(e.target.value)} className={select}>
              <option value="">All</option>
              {p.schools.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
            <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden />
          </span>
        </label>

        <label className="flex items-center gap-3 text-sm font-medium text-text-secondary">
          <span>Status</span>
          <span className="relative">
            <select value={p.status} onChange={(e) => p.onStatus(e.target.value as UserStatusFilter)} className={select}>
              <option value="All">All</option>
              <option value="Locked">Locked</option>
            </select>
            <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden />
          </span>
        </label>

        <div className="ml-auto flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            leftIcon={p.exporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            onClick={p.onExport}
            disabled={p.exportDisabled || p.exporting}
          >
            {p.exporting ? "Exporting…" : "Export"}
          </Button>
          {p.onInvite && (
            <Button type="button" variant="primary" leftIcon={<Plus size={16} />} onClick={p.onInvite}>
              Invite School Admin
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
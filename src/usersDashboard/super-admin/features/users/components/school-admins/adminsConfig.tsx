import { Check, Lock, User, UserPlus } from "lucide-react";
import type { UsersPageConfig } from "../../types";
import { lastLoginColumn, statusColumn } from "../shared/commonColumns";
import { UserCell } from "../shared/UserCell";

export const adminsConfig: UsersPageConfig = {
  kind: "admin",
  noun: "school admins",
  searchPlaceholder: "Search by name or email...",
  pageSize: 10,
  minTableWidth: "min-w-[1020px]",
  canEmail: true,
  canInvite: true,
  columns: [
    {
      key: "name",
      header: "Name",
      render: (u) => <UserCell name={u.name} sub={`${u.location ?? "—"} · ${u.plan ?? "No plan"}`} />,
    },
    { key: "school", header: "School", render: (u) => <span className="text-sm text-text-primary">{u.school}</span> },
    { key: "email", header: "Email", render: (u) => <span className="text-sm text-text-secondary">{u.email}</span> },
    { key: "phone", header: "Phone", render: (u) => <span className="text-sm text-text-primary">{u.phone ?? "—"}</span> },
    lastLoginColumn,
    statusColumn,
  ],
  stats: (s) => [
    { key: "total", icon: User, tone: "blue", label: "Total School Admins", value: s.total },
    { key: "active", icon: Check, tone: "green", label: "Active Admins", value: s.active, hint: "Currently active" },
    { key: "locked", icon: Lock, tone: "red", label: "Locked Accounts", value: s.locked, hint: "Require attention" },
    { key: "recent", icon: UserPlus, tone: "amber", label: "Recently Added", value: s.recent, hint: "Recently joined" },
  ],
};
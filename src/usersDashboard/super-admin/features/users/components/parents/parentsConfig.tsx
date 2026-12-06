import { Check, Lock, User, UserPlus } from "lucide-react";
import type { UsersPageConfig } from "../../types";
import { lastLoginColumn, statusColumn } from "../shared/commonColumns";
import { TwoLine, UserCell } from "../shared/UserCell";

export const parentsConfig: UsersPageConfig = {
  kind: "parent",
  noun: "parents",
  searchPlaceholder: "Search by name or email...",
  pageSize: 10,
  minTableWidth: "min-w-[960px]",
  canEmail: false,
  canInvite: false,
  columns: [
    { key: "name", header: "Name", render: (u) => <UserCell name={u.name} sub={u.location} /> },
    { key: "school", header: "School", render: (u) => <span className="text-sm font-medium text-text-primary">{u.school}</span> },
    { key: "contact", header: "Contact", render: (u) => <TwoLine title={u.email} sub={u.phone} /> },
    lastLoginColumn,
    statusColumn,
  ],
  stats: (s) => [
    { key: "total", icon: User, tone: "blue", label: "Total Parents", value: s.total },
    { key: "active", icon: Check, tone: "green", label: "Active Parents", value: s.active, hint: "Currently active" },
    { key: "recent", icon: UserPlus, tone: "amber", label: "Recently Registered", value: s.recent, hint: "Recently joined" },
    { key: "locked", icon: Lock, tone: "red", label: "Locked Accounts", value: s.locked, hint: "Require attention" },
  ],
};
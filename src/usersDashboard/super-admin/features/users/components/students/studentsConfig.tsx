import { Check, Lock, User, UserPlus } from "lucide-react";
import type { UsersPageConfig } from "../../types";
import { lastLoginColumn, statusColumn } from "../shared/commonColumns";
import { TwoLine, UserCell } from "../shared/UserCell";

export const studentsConfig: UsersPageConfig = {
  kind: "student",
  noun: "students",
  searchPlaceholder: "Search by name or email...",
  pageSize: 10,
  minTableWidth: "min-w-[1020px]",
  canEmail: false,
  canInvite: false,
  columns: [
    { key: "name", header: "Student Name", render: (u) => <UserCell name={u.name} sub={u.email} /> },
    { key: "school", header: "School", render: (u) => <TwoLine title={u.school} sub={u.location} /> },
    { key: "username", header: "Username", render: (u) => <span className="text-sm text-text-secondary">{u.username}</span> },
    lastLoginColumn,
    statusColumn,
  ],
  stats: (s) => [
    { key: "total", icon: User, tone: "blue", label: "Total Students", value: s.total },
    { key: "active", icon: Check, tone: "green", label: "Currently Active", value: s.active, hint: "Active accounts" },
    { key: "new", icon: UserPlus, tone: "amber", label: "New Admissions", value: s.recent, hint: "Recently joined" },
    { key: "locked", icon: Lock, tone: "red", label: "Locked Accounts", value: s.locked, hint: "Require attention" },
  ],
};
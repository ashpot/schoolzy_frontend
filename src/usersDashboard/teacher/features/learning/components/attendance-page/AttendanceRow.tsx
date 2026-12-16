import { motion } from "framer-motion";
import { rowVariant } from "../../animations/variants";
import { avatarColor, getInitials } from "../../utils/avatar";
import AttendanceStatusToggle from "./AttendanceStatusToggle";
import type { AttendanceStatus, AttendanceStudent } from "../../types/attendance";

interface Props {
  index: number;
  student: AttendanceStudent;
  onToggle: (id: string, status: Exclude<AttendanceStatus, "unmarked">) => void;
}

export default function AttendanceRow({ index, student: s, onToggle }: Props) {
  return (
    <motion.div variants={rowVariant} className="flex items-center gap-3 px-5 py-3 border-t border-border-line02 hover:bg-gray-50/50">
      <span className="w-6 text-xs text-text-muted">{index}</span>
      {s.photo ? (
        <img src={s.photo} alt="" className="w-9 h-9 rounded-full object-cover" />
      ) : (
        <span className={`w-9 h-9 rounded-full flex-center text-xs font-semibold ${avatarColor(s.name || "?")}`}>
          {getInitials(s.name || "?")}
        </span>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-text-primary truncate">{s.name}</p>
        <p className="text-xs text-text-muted">{s.admNo || "No admission no."}</p>
      </div>
      <AttendanceStatusToggle status={s.status} onChange={(st) => onToggle(s.id, st)} />
    </motion.div>
  );
}
import { motion } from "framer-motion";
import { Users } from "lucide-react";

export default function AttendanceEmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="bg-white rounded-2xl card-shadow p-12 flex flex-col items-center gap-2 text-center"
    >
      <span className="w-14 h-14 rounded-full bg-blue-50 flex-center">
        <Users size={22} className="text-brand-primary" />
      </span>
      <p className="text-sm font-medium text-text-primary">No class loaded</p>
      <p className="text-body-small text-text-secondary">
        Choose one of your classes and press Load Students to start marking.
      </p>
    </motion.div>
  );
}
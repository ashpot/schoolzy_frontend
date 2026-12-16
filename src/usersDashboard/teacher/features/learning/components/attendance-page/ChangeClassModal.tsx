import { motion } from "framer-motion";
import { AlertTriangle } from "lucide-react";
import { modalVariant } from "../../animations/variants";

interface Props {
  onKeep: () => void;
  onDiscard: () => void;
}

export default function ChangeClassModal({ onKeep, onDiscard }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onKeep}
      />
      <motion.div
        variants={modalVariant} initial="hidden" animate="show" exit="exit"
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 space-y-4"
      >
        <span className="w-11 h-11 rounded-full bg-amber-50 flex-center">
          <AlertTriangle size={20} className="text-warning" />
        </span>
        <div>
          <h3 className="section-title">Discard unsaved attendance?</h3>
          <p className="text-body-small text-text-secondary mt-1">
            You have marks that haven't been saved. Changing class will discard them.
          </p>
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onKeep} className="px-4 py-2 text-sm rounded-xl border border-border-line02 hover:border-brand-primary hover:text-brand-primary">Keep marking</button>
          <button type="button" onClick={onDiscard} className="px-4 py-2 text-sm rounded-xl bg-danger text-white hover:opacity-90">Discard</button>
        </div>
      </motion.div>
    </div>
  );
}
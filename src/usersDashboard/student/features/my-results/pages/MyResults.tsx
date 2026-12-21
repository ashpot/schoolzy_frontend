import { useState } from "react";
import { motion } from "framer-motion";
import { useMyResult, useTermOptions } from "../hooks/useMyResults";
import CheckResultForm from "../components/check-results/CheckResultForm";
import ResultStats from "../components/check-results/ResultStats";
import ResultSheetTable from "../components/check-results/ResultSheetTable";
import type { CheckResultValues } from "../schemas";
import { fadeUp } from "@/super-admin-auth/animations/variants";

export default function MyResults() {
  const [termId, setTermId] = useState<string | null>(null);
  const terms = useTermOptions();
  const result = useMyResult(termId);

  const onCheck = (v: CheckResultValues) => {
    if (v.term === termId) void result.refetch();
    else setTermId(v.term);
  };

  return (
    <motion.div variants={fadeUp} initial="hidden" animate="show" className="dashboard-p space-y-6">
      <div>
        <h1 className="page-title">Check Result</h1>
        <p className="text-body-small text-text-secondary mt-1">Select a term to view your result sheet.</p>
      </div>

      <CheckResultForm
        terms={terms.data ?? []}
        termsLoading={terms.isLoading}
        termsError={terms.isError}
        onCheck={onCheck}
        isLoading={result.isFetching}
      />

      {termId && result.isLoading && (
        <p className="bg-white rounded-2xl card-shadow p-10 text-center text-sm text-text-secondary">Loading your result…</p>
      )}

      {termId && result.isError && (
        <div className="bg-white rounded-2xl card-shadow p-10 text-center space-y-3">
          <p className="text-sm text-danger">{result.error instanceof Error ? result.error.message : "Could not load your result."}</p>
          <button type="button" onClick={() => void result.refetch()} className="px-4 py-2 text-sm rounded-xl border border-border-line02 hover:border-brand-primary hover:text-brand-primary">
            Retry
          </button>
        </div>
      )}

      {termId && result.data && (
        <>
          <ResultStats result={result.data} />
          <ResultSheetTable result={result.data} />
        </>
      )}
    </motion.div>
  );
}
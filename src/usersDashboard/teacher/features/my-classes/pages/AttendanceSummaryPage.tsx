import { useState } from "react";
import { motion } from "framer-motion";
import { fadeUp } from "../animations/variants";
import AttendanceFilterForm from "../components/attendance-summary/AttendanceFilterForm";
import AttendanceStatCards from "../components/attendance-summary/AttendanceStatCards";
import WeeklyTrendChart from "../components/attendance-summary/WeeklyTrendChart";
import AttendanceDistributionChart from "../components/attendance-summary/AttendanceDistributionChart";
import StudentBreakdownTable from "../components/attendance-summary/StudentBreakdownTable";
import { useAssignedClassOptions } from "../hooks/useClassList";
import { useAttendanceSummary, useTermOptions, type SummaryParams } from "../hooks/useAttendanceSummary";
import type { AttendanceFilterValues } from "../schemas";

export default function AttendanceSummaryPage() {
  const [params, setParams] = useState<SummaryParams | null>(null);
  const classes = useAssignedClassOptions();
  const terms = useTermOptions();
  const summary = useAttendanceSummary(params);

  const onSubmit = (v: AttendanceFilterValues) => {
    if (params && params.classId === v.classId && params.termId === v.termId) void summary.refetch();
    else setParams({ classId: v.classId, termId: v.termId });
  };

  const data = summary.data;

  return (
    <motion.div variants={fadeUp} initial="hidden" animate="show" className="dashboard-p space-y-6">
      <AttendanceFilterForm
        classes={{ options: classes.data ?? [], isLoading: classes.isLoading, isError: classes.isError }}
        terms={{ options: terms.data ?? [], isLoading: terms.isLoading, isError: terms.isError }}
        onSubmit={onSubmit}
        onReset={() => setParams(null)}
        isLoading={summary.isFetching}
      />

      {!params && (
        <p className="bg-white rounded-2xl card-shadow p-10 text-center text-sm text-text-secondary">
          Select a class and term to view the attendance summary.
        </p>
      )}

      {params && summary.isLoading && (
        <p className="bg-white rounded-2xl card-shadow p-10 text-center text-sm text-text-secondary">Loading summary…</p>
      )}

      {params && summary.isError && (
        <div className="bg-white rounded-2xl card-shadow p-10 text-center space-y-3">
          <p className="text-sm text-danger">Could not load the attendance summary.</p>
          <button type="button" onClick={() => void summary.refetch()} className="px-4 py-2 text-sm rounded-xl border border-border-line02 hover:border-brand-primary hover:text-brand-primary">
            Retry
          </button>
        </div>
      )}

      {params && data && (
        <>
          <AttendanceStatCards stats={data.stats} />
          <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-6">
            <WeeklyTrendChart data={data.trend} subtitle={`${data.termName} · ${data.termRange}`} hasRecords={data.hasRecords} />
            <AttendanceDistributionChart slices={data.distribution} rate={data.stats.rate} hasRecords={data.hasRecords} />
          </div>
          <StudentBreakdownTable students={data.students} />
        </>
      )}
    </motion.div>
  );
}
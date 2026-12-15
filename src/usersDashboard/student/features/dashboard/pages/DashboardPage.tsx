import { motion } from "framer-motion";
import { fadeUp } from "../animations/variants";
import { useStudentDetails, useMySubjects } from "../hooks/useDashboard";
import StudentDetailsCard from "../components/dashboard/StudentDetailsCard";
import SubjectsTable from "../components/dashboard/SubjectsTable";

export default function DashboardPage() {
  const { data: student, isLoading, isError, refetch } = useStudentDetails();
  const { data: subjects = [] } = useMySubjects();

  return (
    <motion.div variants={fadeUp} initial="hidden" animate="show" className="dashboard-p space-y-6">
      <div>
        <h1 className="page-title">Dashboard</h1>
        <p className="text-body-small text-text-secondary mt-1">Student Portal</p>
      </div>

      {isError ? (
        <div role="alert" className="bg-white rounded-2xl card-shadow p-6 text-center space-y-3">
          <p className="text-body-small text-text-secondary">We couldn&apos;t load your dashboard.</p>
          <button type="button" onClick={() => refetch()} className="px-4 py-2 rounded-lg border border-border-line02 text-sm hover:bg-bg-input">
            Retry
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-6 items-start">
          {isLoading || !student ? (
            <div className="bg-white rounded-2xl card-shadow p-6 animate-pulse" aria-busy="true">
              <div className="h-64 bg-bg-input rounded-xl" />
            </div>
          ) : (
            <StudentDetailsCard student={student} />
          )}
          <SubjectsTable subjects={subjects} />
        </div>
      )}
    </motion.div>
  );
}
import { motion } from "framer-motion";
import { fadeUp } from "../animations/variants";
import { useParentDetails, useMyKids } from "../hooks/useDashboard";
import ParentDetailsCard from "../components/dashboard/ParentDetailsCard";
import MyKidsCard from "../components/dashboard/MyKidsCard";

export default function DashboardPage() {
  const { data: parent, isLoading, isError, refetch } = useParentDetails();
  const { data: children = [] } = useMyKids();

  return (
    <motion.div variants={fadeUp} initial="hidden" animate="show" className="dashboard-p space-y-6">
      <div>
        <h1 className="page-title">Dashboard</h1>
        <p className="text-body-small text-text-secondary mt-1">Welcome back to your parent portal</p>
      </div>

      {isError ? (
        <div role="alert" className="bg-white rounded-2xl card-shadow p-6 text-center space-y-3">
          <p className="text-body-small text-text-secondary">We couldn&apos;t load your dashboard.</p>
          <button type="button" onClick={() => refetch()} className="px-4 py-2 rounded-lg border border-border-line02 text-sm hover:bg-bg-input">
            Retry
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {isLoading || !parent ? (
            <div className="bg-white rounded-2xl card-shadow p-6 animate-pulse" aria-busy="true">
              <div className="h-40 bg-bg-input rounded-xl" />
            </div>
          ) : (
            <ParentDetailsCard parent={parent} />
          )}
          <MyKidsCard children={children} />
        </div>
      )}
    </motion.div>
  );
}
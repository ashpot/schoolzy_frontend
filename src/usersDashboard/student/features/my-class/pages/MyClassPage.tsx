import { motion } from "framer-motion";
import { useMyClass } from "../hooks/useMyClass";
import ClassListTable from "../components/class-list/ClassListTable";
import { fadeUp } from "@/super-admin-auth/animations/variants";

export default function MyClassPage() {
  const { info, classmates } = useMyClass();

  const noClass = info.isSuccess && info.data === null;

  return (
    <motion.div variants={fadeUp} initial="hidden" animate="show" className="dashboard-p space-y-6">
      <div>
        <h1 className="page-title">Class List</h1>
        <p className="text-body-small text-text-secondary mt-1">Student Portal</p>
      </div>

      {noClass ? (
        <p className="bg-white rounded-2xl card-shadow p-10 text-center text-sm text-text-secondary">
          You haven't been placed in a class yet. Please contact your school admin.
        </p>
      ) : (
        <ClassListTable
          className={info.data?.className ?? ""}
          classmates={classmates.data ?? []}
          isLoading={info.isLoading || classmates.isLoading}
          isError={info.isError || classmates.isError}
          onRetry={() => void (info.isError ? info.refetch() : classmates.refetch())}
        />
      )}
    </motion.div>
  );
}
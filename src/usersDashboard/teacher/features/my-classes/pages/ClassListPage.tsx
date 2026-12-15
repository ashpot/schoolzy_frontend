import { useState } from "react";
import { motion } from "framer-motion";
import { fadeUp } from "../animations/variants";
import ClassListFilterForm from "../components/class-list/ClassListFilterForm";
import EnrolledStudentsTable from "../components/class-list/EnrolledStudentsTable";
import { useAssignedClassOptions, useClassStudents } from "../hooks/useClassList";
import type { ClassListFilterValues } from "../schemas";

export default function ClassListPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const classes = useAssignedClassOptions();
  const students = useClassStudents(selectedId);

  const onSubmit = (values: ClassListFilterValues) => {
    if (values.classId === selectedId) void students.refetch();
    else setSelectedId(values.classId);
  };

  const selectedLabel = classes.data?.find((c) => c.value === selectedId)?.label ?? "";

  return (
    <motion.div variants={fadeUp} initial="hidden" animate="show" className="dashboard-p space-y-6">
      <ClassListFilterForm
        options={classes.data ?? []}
        isLoadingOptions={classes.isLoading}
        isOptionsError={classes.isError}
        onSubmit={onSubmit}
        isLoading={students.isFetching}
      />

      {selectedId && (
        <EnrolledStudentsTable
          className={selectedLabel}
          students={students.data ?? []}
          isLoading={students.isLoading}
          isError={students.isError}
          onRetry={() => void students.refetch()}
        />
      )}
    </motion.div>
  );
}
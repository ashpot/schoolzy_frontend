import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, History } from "lucide-react";
import { loadAttendanceSchema, type LoadAttendanceValues } from "../schemas";
import { useAssignedClassOptions } from "../../my-classes/hooks/useClassList";
import { useAttendanceSession } from "../hooks/useAttendanceSession";
import { localDateString } from "../utils/attendanceMapper";
import { fadeUp } from "../animations/variants";
import AttendanceSetupForm from "../components/attendance-page/AttendanceSetupForm";
import AttendancePanel from "../components/attendance-page/AttendancePanel";
import AttendanceEmptyState from "../components/attendance-page/AttendanceEmptyState";
import ChangeClassModal from "../components/attendance-page/ChangeClassModal";

export default function AttendancePage() {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const restored = useRef(false);
  const classes = useAssignedClassOptions();
  const options = classes.data ?? [];
  const s = useAttendanceSession();

  const methods = useForm<LoadAttendanceValues>({
    resolver: zodResolver(loadAttendanceSchema),
    defaultValues: { classGroup: "" },
  });

  const onLoad = methods.handleSubmit(({ classGroup }) =>
    s.load(classGroup, options.find((o) => o.value === classGroup)?.label ?? "")
  );

  // Resume an unsaved session left behind when the user navigated away
  useEffect(() => {
    const draft = s.initialDraft;
    if (!draft || restored.current || classes.isLoading || options.length === 0) return;
    restored.current = true;
    if (options.some((o) => o.value === draft.classGroupId)) s.load(draft.classGroupId, draft.className, draft);
    else s.discard(); // no longer assigned to this class
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classes.isLoading, options.length]);

  // Keep the dropdown showing the class being marked while the form is locked
  useEffect(() => {
    if (s.locked && s.session) methods.setValue("classGroup", s.session.classGroupId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.locked, s.session]);

  const clearSession = () => {
    s.discard();
    methods.reset({ classGroup: "" });
    setConfirmOpen(false);
  };
  const onChangeClass = () => (s.dirty ? setConfirmOpen(true) : clearSession());

  const pill = s.saved
    ? { text: "Attendance saved", cls: "bg-green-50 border-green-200 text-green-700", Icon: CheckCircle2 }
    : s.resumed
    ? { text: "Resumed where you left off", cls: "bg-blue-50 border-blue-200 text-brand-primary", Icon: History }
    : null;

  return (
    <motion.div variants={fadeUp} initial="hidden" animate="show" className="dashboard-p space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">Attendance</h1>
          <p className="text-body-small text-text-secondary mt-1">
            Take daily attendance for the classes assigned to you
          </p>
        </div>
        <AnimatePresence>
          {pill && (
            <motion.div
              key={pill.text}
              initial={{ opacity: 0, y: -8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium ${pill.cls}`}
            >
              <pill.Icon className="w-3.5 h-3.5" />
              {pill.text}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6 items-start">
        <FormProvider {...methods}>
          <AttendanceSetupForm
            options={options}
            optionsLoading={classes.isLoading}
            optionsError={classes.isError}
            isLoading={s.isLoading}
            locked={s.locked}
            date={s.session?.date ?? localDateString()}
            error={s.loadError}
            onSubmit={onLoad}
            onChangeClass={onChangeClass}
          />
        </FormProvider>

        <AnimatePresence mode="wait">
          {!s.session ? (
            <AttendanceEmptyState key="empty" />
          ) : (
            <AttendancePanel
              key="loaded"
              session={s.session}
              students={s.students}
              search={s.search}
              page={s.page}
              prefilled={s.prefilled}
              markedCount={s.markedCount}
              isSaving={s.isSaving}
              saveError={s.saveError}
              onSearchChange={s.setSearch}
              onPageChange={s.setPage}
              onToggleStatus={s.toggleStatus}
              onMarkAllPresent={s.markAllPresent}
              onReset={s.resetAll}
              onSave={s.save}
            />
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {confirmOpen && <ChangeClassModal onKeep={() => setConfirmOpen(false)} onDiscard={clearSession} />}
      </AnimatePresence>
    </motion.div>
  );
}
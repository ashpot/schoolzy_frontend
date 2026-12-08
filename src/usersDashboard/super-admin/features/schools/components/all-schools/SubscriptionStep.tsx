import { useEffect, useRef } from "react";
import { useFormContext } from "react-hook-form";
import { motion } from "framer-motion";
import FormInput from "@/shared/ui/FormInput";
import FormSelect from "@/shared/ui/FormSelect";
import type { CreateSchoolInput } from "../../schemas";
import { PLAN_DEFAULTS, PLAN_SELECT_OPTIONS, isSchoolPlan } from "../../utils/constants";
import { formatNaira } from "../../utils/format";

export default function SubscriptionStep({ isLoading }: { isLoading: boolean }) {
  const { register, watch, setValue, formState: { errors } } = useFormContext<CreateSchoolInput>();
  const plan = watch("plan");
  const prevPlan = useRef(plan);

  // Picking a plan pre-fills its student limit. The ref stops this overwriting edits when you return to this step.
  useEffect(() => {
    if (plan === prevPlan.current) return;
    prevPlan.current = plan;
    if (isSchoolPlan(plan)) {
      setValue("maxStudents", PLAN_DEFAULTS[plan].students, { shouldDirty: true });
    }
  }, [plan, setValue]);

  const info = isSchoolPlan(plan) ? PLAN_DEFAULTS[plan] : null;

  return (
    <div className="space-y-5">
      <FormSelect
        label="Subscription Plan *"
        options={PLAN_SELECT_OPTIONS}
        placeholder="Select plan"
        error={errors.plan?.message}
        {...register("plan")}
      />

      <FormInput
        label="Expected Student Capacity"
        type="number"
        inputMode="numeric"
        min={1}
        error={errors.maxStudents?.message}
        isLoading={isLoading}
        {...register("maxStudents")}
      />

      {info && (
        <motion.div
          key={plan}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-sa-blue-line bg-sa-blue-soft p-4"
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider text-sa-blue-text">{plan} plan summary</p>
          <p className="mt-1 text-sm text-text-primary">
            {formatNaira(info.price)}/yr · Up to {info.students} students, {info.teachers} teachers, {info.storageGb} GB storage
          </p>
        </motion.div>
      )}
    </div>
  );
}
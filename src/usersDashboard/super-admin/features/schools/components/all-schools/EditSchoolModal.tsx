import { useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import Button from "@/shared/ui/Button";
import FormInput from "@/shared/ui/FormInput";
import SubmitButton from "@/shared/ui/SubmitButton";
import { useUpdateSchool } from "../../hooks/useSchools";
import { editSchoolSchema, type EditSchoolValues } from "../../schemas/edit";
import type { SchoolDetail } from "../../types/detail";
import { buildUpdatePayload } from "../../utils/buildUpdatePayload";
import ModalShell from "./ModalShell";

interface Field {
  name: keyof EditSchoolValues;
  label: string;
  full?: boolean;
}

const FIELDS: Field[] = [
  { name: "name", label: "School Name", full: true },
  { name: "code", label: "School Code" },
  { name: "capacity", label: "Expected Student Capacity" },
  { name: "email", label: "School Email" },
  { name: "phone", label: "Phone" },
  { name: "address", label: "Address", full: true },
  { name: "city", label: "City" },
  { name: "state", label: "State" },
  { name: "motto", label: "Motto", full: true },
  { name: "description", label: "Description", full: true },
];

interface EditSchoolModalProps {
  school: SchoolDetail;
  onClose: () => void;
}

export default function EditSchoolModal({ school, onClose }: EditSchoolModalProps) {
  const titleId = useId();
  const mutation = useUpdateSchool();

  const {
    register,
    handleSubmit,
    formState: { errors, dirtyFields },
  } = useForm<EditSchoolValues>({
    resolver: zodResolver(editSchoolSchema),
    // The API has no single-school read yet: motto, description and capacity start empty.
    defaultValues: {
      name: school.name,
      code: school.code ?? "",
      capacity: "",
      email: school.email ?? "",
      phone: school.phone ?? "",
      address: school.address ?? "",
      city: school.city ?? "",
      state: school.state ?? "",
      motto: "",
      description: "",
    },
  });

  const onSubmit = (values: EditSchoolValues) => {
    const changes = buildUpdatePayload(values, dirtyFields);
    if (Object.keys(changes).length === 0) return onClose();
    // TODO: Replace with actual API call (live: PATCH platform/schools/<tenant_uuid>/)
    mutation.mutate({ id: school.id, changes }, { onSuccess: onClose });
  };

  return (
    <ModalShell onClose={onClose} labelledBy={titleId} widthClass="max-w-2xl">
      <div className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="font-jakarta text-xl font-semibold text-text-primary">Edit School</h2>
            <p className="mt-1 text-sm text-text-secondary">Only the fields you change are saved.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-text-muted hover:bg-sa-gray-soft">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            {FIELDS.map((f) => (
              <div key={f.name} className={f.full ? "sm:col-span-2" : undefined}>
                <FormInput
                  label={f.label}
                  error={errors[f.name]?.message}
                  isLoading={mutation.isPending}
                  {...register(f.name)}
                />
              </div>
            ))}
          </div>

          {mutation.isError && (
            <p role="alert" className="text-sm text-danger">{mutation.error.message}</p>
          )}

          <div className="flex items-center justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose} disabled={mutation.isPending}>Cancel</Button>
            <SubmitButton label="Save Changes" isLoading={mutation.isPending} />
          </div>
        </form>
      </div>
    </ModalShell>
  );
}
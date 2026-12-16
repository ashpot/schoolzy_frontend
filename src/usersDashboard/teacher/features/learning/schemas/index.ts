import { z } from "zod";

export const loadAttendanceSchema = z.object({
  classGroup: z.string().min(1, "Please select a class"),
});
export type LoadAttendanceValues = z.infer<typeof loadAttendanceSchema>;

export const uploadLessonNoteSchema = z.object({
  title: z.string().min(1, "Title is required"),
  subject: z.string().min(1, "Select a subject"),
  classId: z.string().min(1, "Select a class"),
  week: z.string().min(1, "Select a week"),
  file: z.instanceof(FileList).refine((f) => f.length > 0, "Attach a file"),
});
export type UploadLessonNoteValues = z.infer<typeof uploadLessonNoteSchema>;
import { Designation } from "@/types/teacher.types"
import { z } from "zod"

const dateSchema = z.union([z.string(), z.date()]).refine((value) => {
  const date = new Date(value)
  return !Number.isNaN(date.getTime())
}, "Invalid date")

export const createTeacherValidationSchema = z.object({
  userId: z.string().min(1, "Invalid user ID"),

  fatherName: z
    .string()
    .trim()
    .min(2, "Father name must be at least 2 characters")
    .max(100),

  motherName: z
    .string()
    .trim()
    .min(2, "Mother name must be at least 2 characters")
    .max(100),

  district: z.string().trim().min(2, "District is required").max(100),

  upazilla: z.string().trim().min(2, "Upazilla is required").max(100),

  address: z.string().trim().max(500).optional(),

  designation: z.enum(Designation, {
    message: "Please select a designation",
  }),

  dateOfBirth: dateSchema,

  joiningDate: dateSchema.optional(),

  schoolId: z.string().min(1, "School is required"),

  disciplineId: z.string().min(1, "Discipline is required"),

  officeLocation: z.string().trim().max(150).optional(),
})

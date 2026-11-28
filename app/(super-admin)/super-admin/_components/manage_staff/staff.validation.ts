import { z } from "zod"

export const dateSchema = z
  .string()
  .trim()
  .min(1, "Date is required")
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    message: "Please enter a valid date",
  })
export const staffValidationSchema = z.object({
  userId: z.string().trim().min(1, "User ID is required"),

  schoolId: z.string().trim().min(1, "Please select a discipline"),

  disciplineId: z.string().trim().min(1, "Discipline is required"),

  jobTitle: z
    .string()
    .trim()
    .min(1, "Job title is required")
    .max(120, "Job title is too long"),

  joiningDate: z
    .string()
    .trim()
    .min(1, "Joining date is required")
    .refine((value) => !Number.isNaN(Date.parse(value)), {
      message: "Please enter a valid joining date",
    }),

  fatherName: z
    .string()
    .trim()
    .min(2, "Father name must be at least 2 characters")
    .max(100, "Father name is too long"),

  motherName: z
    .string()
    .trim()
    .min(2, "Mother name must be at least 2 characters")
    .max(100, "Mother name is too long"),

  dateOfBirth: z
    .string()
    .trim()
    .min(1, "Date of birth is required")
    .refine((value) => !Number.isNaN(Date.parse(value)), {
      message: "Please enter a valid date of birth",
    }),

  district: z.string().trim().min(2, "District is required"),

  upazilla: z.string().trim().min(2, "Upazila is required"),

  address: z.string().trim().max(500, "Address is too long").optional(),
})

export type StaffFormValues = z.infer<typeof staffValidationSchema>

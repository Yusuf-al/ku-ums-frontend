import { z } from "zod"

export const createCourseValidationSchema = z.object({
  courseCode: z
    .string()
    .trim()
    .min(1, "Course code is required")
    .max(30, "Course code cannot exceed 30 characters"),

  title: z
    .string()
    .trim()
    .min(1, "Course title is required")
    .max(200, "Course title cannot exceed 200 characters"),

  description: z.string().trim(),

  disciplineId: z.string().trim().min(1, "Please select a discipline"),

  credit: z
    .string()
    .trim()
    .min(1, "Credit is required")
    .refine((value) => {
      const number = Number(value)
      return Number.isFinite(number) && number > 0
    }, "Credit must be greater than 0")
    .refine((value) => Number(value) <= 99.99, "Credit cannot exceed 99.99")
    .refine(
      (value) => Number.isInteger(Number(value) * 100),
      "Credit can have at most 2 decimal places"
    )
    .transform(Number),

  isOffered: z.boolean(),

  status: z.enum(["ACTIVE", "ARCHIVED", "INACTIVE"]),
})

export type CreateCourseFormValues = z.input<
  typeof createCourseValidationSchema
>

export type CreateCoursePayload = z.output<typeof createCourseValidationSchema>

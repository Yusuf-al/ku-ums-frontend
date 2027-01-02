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
      (value) => {
        // 1.1 * 100 is 110.00000000000001
        const hundredths = Number(value) * 100
        return Math.abs(hundredths - Math.round(hundredths)) < 1e-6
      },
      "Credit can have at most 2 decimal places"
    )
    .transform(Number),

  type: z.enum(["Theory", "Lab"]),

  status: z.enum(["ACTIVE", "ARCHIVED", "INACTIVE"]),
})

export type CreateCourseFormValues = z.input<
  typeof createCourseValidationSchema
>

export type CreateCoursePayload = z.output<typeof createCourseValidationSchema>

import { z } from "zod"

const optionalDateSchema = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.coerce.date().nullable().optional()
)

export const createTermSchema = z
  .object({
    year: z.string(),
    termNo: z.string(),
    academicSession: z.string().trim().min(1).max(20),
    name: z.string().trim().min(1).max(100),

    startDate: z.preprocess(
      (value) => (value === "" ? undefined : value),
      z.coerce.date()
    ),

    endDate: optionalDateSchema,
    registrationStart: optionalDateSchema,
    registrationEnd: optionalDateSchema,

    // The backend derives "current" from the status
    status: z.enum(["PLANNED", "REGISTRATION_OPEN"]).optional(),
  })
  .refine(
    (data) =>
      data.status !== "REGISTRATION_OPEN" ||
      (!!data.registrationStart && !!data.registrationEnd),
    {
      message: "Set the registration dates to open registration",
      path: ["registrationStart"],
    }
  )
  .refine((data) => !data.endDate || data.endDate >= data.startDate, {
    message: "End date must be on or after the start date",
    path: ["endDate"],
  })
  .refine(
    (data) =>
      !data.registrationStart ||
      !data.registrationEnd ||
      data.registrationEnd >= data.registrationStart,
    {
      message:
        "Registration end date must be on or after registration start date",
      path: ["registrationEnd"],
    }
  )

export const updateTermSchema = z.object({
  year: z.string().optional(),
  termNo: z.string().optional(),
  academicSession: z.string().trim().min(1).max(20).optional(),
  name: z.string().trim().min(1).max(100).optional(),
  startDate: z.coerce.date().optional(),
  endDate: optionalDateSchema,
  registrationStart: optionalDateSchema,
  registrationEnd: optionalDateSchema,
  status: z
    .enum([
      "CANCELLED",
      "COMPLETED",
      "IN_PROGRESS",
      "PLANNED",
      "REGISTRATION_OPEN",
    ])
    .optional(),
  isCurrent: z.boolean().optional(),
})

export type ICreateTerm = z.infer<typeof createTermSchema>
export type IUpdateTermPayload = z.infer<typeof updateTermSchema>

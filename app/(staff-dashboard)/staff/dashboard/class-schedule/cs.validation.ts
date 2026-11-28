import { z } from "zod"

const time12HourRegex = /^(0?[1-9]|1[0-2]):[0-5]\d\s*(AM|PM)$/i

export const createClassScheduleSchema = z
  .object({
    offeredCourseId: z.string().uuid("Please select an offered course"),

    classroomId: z.string().uuid(),

    day: z.enum([
      "SUNDAY",
      "MONDAY",
      "TUESDAY",
      "WEDNESDAY",
      "THURSDAY",
      "FRIDAY",
      "SATURDAY",
    ]),

    startTime: z
      .string()
      .trim()
      .regex(time12HourRegex, "Use format like 11:00 AM"),

    endTime: z
      .string()
      .trim()
      .regex(time12HourRegex, "Use format like 12:00 PM"),

    isActive: z.boolean().optional(),
  })
  .refine(
    (data) => {
      const toMinutes = (time: string) => {
        const match = time.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i)

        if (!match) return -1

        let hours = Number(match[1])
        const minutes = Number(match[2])
        const period = match[3].toUpperCase()

        if (period === "PM" && hours !== 12) hours += 12
        if (period === "AM" && hours === 12) hours = 0

        return hours * 60 + minutes
      }

      return toMinutes(data.endTime) > toMinutes(data.startTime)
    },
    {
      message: "End time must be later than start time",
      path: ["endTime"],
    }
  )

export type CreateClassScheduleFormValues = z.infer<
  typeof createClassScheduleSchema
>

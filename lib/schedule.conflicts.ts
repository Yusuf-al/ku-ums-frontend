import { formatStatus } from "@/lib/formatStatus"
import { timeToMinutes } from "@/lib/schedule.utils"
import { ClassScheduleItem, DayOfWeek } from "@/types/schedule.types"

/** The days the backend accepts. Friday and Saturday are the weekend */
export const CLASS_DAYS: DayOfWeek[] = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
]

export const floorName = (floorNo: number) =>
  floorNo === 0 ? "Ground floor" : `Floor ${floorNo}`

/** The course that gets the new class */
export interface IScheduleCourse {
  id: string
  instructorIds: string[]
  /** Teacher id -> name, for the messages */
  instructorNames?: Record<string, string>
}

export interface ITimeSlot {
  days: DayOfWeek[]
  startTime: string
  endTime: string
}

/** "Sunday, 09:00 AM to 10:30 AM" */
export const formatClassTime = (
  item: Pick<ClassScheduleItem, "day" | "startTime" | "endTime">
) => `${formatStatus(item.day)}, ${item.startTime} to ${item.endTime}`

export const isTimeRange = (startTime: string, endTime: string) =>
  Boolean(startTime && endTime) &&
  timeToMinutes(endTime) > timeToMinutes(startTime)

/** Active classes that run at the same time as the slot. Back to back is fine */
export function findOverlapping(
  schedules: ClassScheduleItem[],
  { days, startTime, endTime }: ITimeSlot
) {
  if (!isTimeRange(startTime, endTime)) return []
  const start = timeToMinutes(startTime)
  const end = timeToMinutes(endTime)

  return schedules.filter(
    (item) =>
      item.isActive !== false &&
      days.includes(item.day) &&
      timeToMinutes(item.startTime) < end &&
      timeToMinutes(item.endTime) > start
  )
}

/** One message for every class that keeps a teacher of the course busy */
export function getTeacherConflicts(
  course: IScheduleCourse,
  overlapping: ClassScheduleItem[]
) {
  return overlapping.flatMap((item) => {
    const teacherId = item.offeredCourse.instructorIds.find((id) =>
      course.instructorIds.includes(id)
    )
    if (!teacherId || item.offeredCourse.id === course.id) return []

    const name =
      course.instructorNames?.[teacherId] ?? "The teacher of this course"
    return `${name} already teaches ${item.offeredCourse.course.courseCode} on ${formatClassTime(item)}. Choose another time.`
  })
}

/** What the user should read when saving a class fails */
export function getScheduleError(error: unknown) {
  const { status, message } = error as { status?: number; message?: string }

  if (!status) {
    return "The server did not answer. Check your internet connection, then look in the list before you try again."
  }
  if (status >= 500 && status !== 503) {
    return "The class was not saved because of a problem on the server. Please try again."
  }
  return message || "The class was not saved. Please try again."
}

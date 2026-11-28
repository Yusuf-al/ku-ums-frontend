import { IDailyAttendance } from "@/types/attendance.types"
import {
  IClassSchedule,
  IRegisteredCourse,
  IRegisteredCourseAssessment,
} from "@/types/course.types"

/* ---------------- Time helpers ---------------- */

/** "Today" and "now" are always decided in this timezone, not the browser's. */
export const APP_TIME_ZONE = "Asia/Dhaka"

export function getZonedNow(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: APP_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date)

  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? ""

  return {
    dateKey: `${get("year")}-${get("month")}-${get("day")}`,
    weekday: get("weekday").toLowerCase().slice(0, 3),
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  }
}

export const isSameWeekday = (day: string, weekday: string) =>
  day.trim().slice(0, 3).toLowerCase() === weekday

/**
 * Converts a time into minutes since midnight.
 * Accepts "09:30", "09:30:00", "9:30 AM" and ISO strings such as
 * "1970-01-01T09:30:00.000Z" (Prisma `Time` columns, read as UTC clock time).
 */
export function toMinutes(value?: string | null): number | null {
  if (!value) return null

  if (/^\d{4}-\d{2}-\d{2}T/.test(value)) {
    const date = new Date(value)
    return Number.isNaN(date.getTime())
      ? null
      : date.getUTCHours() * 60 + date.getUTCMinutes()
  }

  const match = value.trim().match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?$/i)
  if (!match) return null

  let hours = Number(match[1])
  const minutes = Number(match[2])
  const meridiem = match[3]?.toUpperCase()

  if (meridiem === "PM" && hours < 12) hours += 12
  if (meridiem === "AM" && hours === 12) hours = 0

  return hours * 60 + minutes
}

export function formatMinutes(total: number) {
  const hours24 = Math.floor(total / 60) % 24
  const minutes = total % 60
  const meridiem = hours24 >= 12 ? "PM" : "AM"
  const hours12 = hours24 % 12 || 12
  return `${String(hours12).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${meridiem}`
}

export const asArray = <T>(value: unknown): T[] =>
  Array.isArray(value) ? (value as T[]) : []

/* ---------------- Today's classes ---------------- */

export type ClassStatus = "ONGOING" | "UPCOMING" | "ENDED"

export interface TodayClass {
  key: string
  courseCode: string
  title: string
  start: number
  end: number
  room: string
  status: ClassStatus
  /** PRESENT / ABSENT / LATE ... or null when nothing has been marked. */
  attendance: string | null
}

/** The API may also send the schedule id; the shared type does not list it yet. */
type Schedule = IClassSchedule & { id?: string }

const buildRoom = (schedule: IClassSchedule) => {
  const { classroom } = schedule
  if (!classroom) return ""
  return [classroom.academicBuilding?.name, classroom.title || classroom.roomNo]
    .filter(Boolean)
    .join(" · ")
}

/**
 * Finds the attendance record for this exact class on today's date.
 * Matches by schedule id when available, otherwise by offered course + start time.
 */
function findAttendance(
  records: IDailyAttendance[],
  course: IRegisteredCourse,
  schedule: Schedule,
  dateKey: string
) {
  return records.find((record) => {
    const session = record.classSession
    if (!session || session.sessionDate?.slice(0, 10) !== dateKey) return false

    const recordSchedule = session.classSchedule
    if (schedule.id) return recordSchedule?.id === schedule.id

    return (
      recordSchedule?.offeredCourse?.id === course.id &&
      toMinutes(recordSchedule.startTime) === toMinutes(schedule.startTime)
    )
  })
}

const STATUS_ORDER: Record<ClassStatus, number> = {
  ONGOING: 0,
  UPCOMING: 1,
  ENDED: 2,
}

/** Every class scheduled for today: ongoing first, then upcoming, then ended. */
export function getTodayClasses(
  courses: IRegisteredCourse[],
  attendance: IDailyAttendance[],
  now: Date
): TodayClass[] {
  const { dateKey, weekday, minutes: nowMinutes } = getZonedNow(now)
  const result: TodayClass[] = []

  courses.forEach((course) => {
    ;(course.classSchedules ?? []).forEach((schedule: Schedule, index) => {
      if (!isSameWeekday(schedule.day, weekday)) return

      const start = toMinutes(schedule.startTime)
      const end = toMinutes(schedule.endTime)
      if (start === null || end === null) return

      const status: ClassStatus =
        nowMinutes < start ? "UPCOMING" : nowMinutes < end ? "ONGOING" : "ENDED"

      result.push({
        key: `${course.id}-${index}`,
        courseCode: course.course.courseCode,
        title: course.course.title,
        start,
        end,
        room: buildRoom(schedule),
        status,
        attendance:
          findAttendance(attendance, course, schedule, dateKey)?.status ?? null,
      })
    })
  })

  return result.sort(
    (a, b) =>
      STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || a.start - b.start
  )
}

export const countTodayClasses = (courses: IRegisteredCourse[], now: Date) => {
  const { weekday } = getZonedNow(now)

  return courses.reduce(
    (total, course) =>
      total +
      (course.classSchedules ?? []).filter((s) => isSameWeekday(s.day, weekday))
        .length,
    0
  )
}

/* ---------------- Assessments ---------------- */

export interface PendingAssessment extends IRegisteredCourseAssessment {
  courseCode: string
  courseTitle: string
}

const normalizeStatus = (status: string) =>
  status
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_")

export const isActiveAssessment = (status: string) =>
  ["PLANNED", "IN_PROGRESS"].includes(normalizeStatus(status))

export const getActiveAssessments = (
  courses: IRegisteredCourse[]
): PendingAssessment[] =>
  courses.flatMap((course) =>
    (course.assessmentComponents ?? [])
      .filter((assessment) => isActiveAssessment(assessment.status))
      .map((assessment) => ({
        ...assessment,
        courseCode: course.course.courseCode,
        courseTitle: course.course.title,
      }))
  )

/** "IN_PROGRESS" -> "In Progress" (used by the assessments card). */
export const formatStatus = (status: string) =>
  normalizeStatus(status)
    .split("_")
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(" ")

/* ---------------- Misc ---------------- */

export const totalCredits = (courses: IRegisteredCourse[]) =>
  courses.reduce((sum, course) => sum + (Number(course.course.credit) || 0), 0)

export const COURSE_COLORS = [
  { color: "#00AEEF", tint: "#E5F7FD" },
  { color: "#F58220", tint: "#FFF0E2" },
  { color: "#159D78", tint: "#E4F7EF" },
]

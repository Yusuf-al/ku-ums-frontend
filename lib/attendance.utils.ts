import { ICourseAttendance } from "@/types/attendance.types"

export type AttendanceLevel = "LOW" | "WARNING" | "GOOD"

// < 75 red, 75-85 yellow, > 85 green
export const getAttendanceLevel = (percentage: number): AttendanceLevel => {
  if (percentage < 75) return "LOW"
  if (percentage <= 85) return "WARNING"
  return "GOOD"
}

const normalize = (code: string) => code.replace(/\s+/g, "").toUpperCase()

// Lookup by course code, so "CSE 1103" matches "CSE1103" too
export const buildAttendanceMap = (courses: ICourseAttendance[] = []) =>
  new Map(courses.map((c) => [normalize(c.courseCode), c]))

export const findCourseAttendance = (
  map: Map<string, ICourseAttendance>,
  courseCode: string
) => map.get(normalize(courseCode))

export const LEVEL_COLORS: Record<
  AttendanceLevel,
  { bar: string; text: string; bg: string; label: string }
> = {
  LOW: {
    bar: "bg-red-500",
    text: "text-red-700",
    bg: "bg-red-50",
    label: "Low attendance",
  },
  WARNING: {
    bar: "bg-amber-500",
    text: "text-amber-700",
    bg: "bg-amber-50",
    label: "Needs attention",
  },
  GOOD: {
    bar: "bg-emerald-500",
    text: "text-emerald-700",
    bg: "bg-emerald-50",
    label: "Good attendance",
  },
}

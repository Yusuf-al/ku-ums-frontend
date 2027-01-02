import { useEffect, useState } from "react"
import type { IClassChange } from "@/lib/class-changes"

// ---------- Types (move these to "@/types/teacher.types" if you prefer) ----------

export interface ITeacherScheduleItem {
  id: string
  day: string // "MONDAY"
  startTime: string // "11:00 AM"
  endTime: string // "12:00 PM"
  changes?: IClassChange[]
  classroom: {
    id: string
    roomNo: string
    floorNo: number
    academicBuilding?: { name: string; location: string }
  }
  offeredCourse: {
    id: string
    academicTerm: string
    academicYear: string
    status: string
    course: {
      id: string
      courseCode: string
      title: string
      credit: number | string
    }
  }
}

export interface ITeacherClassScheduleResponse {
  data: ITeacherScheduleItem[]
}

export type ClassState = "UPCOMING" | "ONGOING" | "COMPLETED"

// ---------- Colors ----------

const ACCENT_COLORS = ["#00AEEF", "#F58220", "#14B8A6", "#7C6CE0"]

// Same course always gets the same color in every card
export const colorFor = (id: string) => {
  let hash = 0
  for (let i = 0; i < id.length; i++)
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0
  return ACCENT_COLORS[hash % ACCENT_COLORS.length]
}

// ---------- Time helpers ----------

const WEEK_DAYS = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
]

export const getTodayName = (now: Date) => WEEK_DAYS[now.getDay()]

// "11:00 AM" -> 660
export const timeToMinutes = (time: string): number | null => {
  const match = /^(0?[1-9]|1[0-2]):([0-5]\d)\s*(AM|PM)$/i.exec(time.trim())
  if (!match) return null
  let hours = Number(match[1]) % 12
  if (match[3].toUpperCase() === "PM") hours += 12
  return hours * 60 + Number(match[2])
}

// State of a class that is scheduled for TODAY
export const getClassState = (
  startTime: string,
  endTime: string,
  now: Date
): ClassState => {
  const start = timeToMinutes(startTime)
  const end = timeToMinutes(endTime)
  if (start === null || end === null) return "UPCOMING"

  const current = now.getHours() * 60 + now.getMinutes()
  if (current < start) return "UPCOMING"
  if (current < end) return "ONGOING"
  return "COMPLETED"
}

// Next class that has not started yet (today first, then the following days)
export const getNextClass = (schedules: ITeacherScheduleItem[], now: Date) => {
  for (let offset = 0; offset <= 7; offset++) {
    const day = WEEK_DAYS[(now.getDay() + offset) % 7]

    const candidates = schedules
      .filter((s) => s.day === day)
      .filter(
        (s) =>
          offset > 0 ||
          getClassState(s.startTime, s.endTime, now) === "UPCOMING"
      )
      .sort(
        (a, b) =>
          (timeToMinutes(a.startTime) ?? 0) - (timeToMinutes(b.startTime) ?? 0)
      )

    if (candidates.length > 0) {
      return { item: candidates[0], isToday: offset === 0, day }
    }
  }
  return null
}

// Re-renders every minute so Upcoming / Ongoing / Completed stay correct
export const useNow = (intervalMs = 60_000) => {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(timer)
  }, [intervalMs])
  return now
}

// ---------- Text helpers ----------

// "IN_PROGRESS" -> "In Progress"
export const formatLabel = (value: string) =>
  value
    .toLowerCase()
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ")

export const capitalize = (value: string) =>
  value.charAt(0) + value.slice(1).toLowerCase()

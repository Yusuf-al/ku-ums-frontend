import { ClassScheduleItem, DayOfWeek } from "@/types/schedule.types"

/** Index = Date.getDay() */
const DAY_KEYS: DayOfWeek[] = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
]

export const UPCOMING_DAYS_COUNT = 5

export interface UpcomingDay {
  key: DayOfWeek
  date: Date
  isToday: boolean
  isTomorrow: boolean
}

/** Today + the next (count - 1) days */
export function getUpcomingDays(
  count = UPCOMING_DAYS_COUNT,
  from = new Date()
): UpcomingDay[] {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(
      from.getFullYear(),
      from.getMonth(),
      from.getDate() + index
    )

    return {
      key: DAY_KEYS[date.getDay()],
      date,
      isToday: index === 0,
      isTomorrow: index === 1,
    }
  })
}

export function formatDayTitle(day: UpcomingDay) {
  if (day.isToday) return "Today"
  if (day.isTomorrow) return "Tomorrow"

  return day.date.toLocaleDateString("en-GB", { weekday: "long" })
}

export function formatDayDate(date: Date) {
  return date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

/** "01:00 PM" -> 780 (minutes since midnight) */
export function timeToMinutes(value: string) {
  const match = value.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i)
  if (!match) return 0

  let hours = Number(match[1]) % 12
  if (match[3].toUpperCase() === "PM") hours += 12

  return hours * 60 + Number(match[2])
}

export function sortByStartTime(a: ClassScheduleItem, b: ClassScheduleItem) {
  return timeToMinutes(a.startTime) - timeToMinutes(b.startTime)
}

export type ClassState = "ongoing" | "upcoming" | "ended"

/** Only meaningful for today's classes */
export function getClassState(item: ClassScheduleItem, now: Date): ClassState {
  const current = now.getHours() * 60 + now.getMinutes()

  if (current >= timeToMinutes(item.endTime)) return "ended"
  if (current >= timeToMinutes(item.startTime)) return "ongoing"
  return "upcoming"
}

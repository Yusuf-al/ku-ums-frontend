import type { ClassScheduleItem, DayOfWeek } from "@/types/schedule.types"
import { timeToMinutes } from "@/lib/schedule.utils"

/** One class on one date that its teacher cancelled or moved */
export interface IClassChange {
  id: string
  date: string // "2027-01-10", the date of the weekly class
  status: "CANCELLED" | "MOVED"
  newDate: string | null
  newStartTime: string | null
  newEndTime: string | null
  newClassroom: ClassScheduleItem["classroom"] | null
  note: string | null
}

interface WeeklyClass {
  day: string
  startTime: string
  endTime: string
  changes?: IClassChange[]
}

/** CANCELLED and MOVED_AWAY: there is no class at this time */
export type ClassNotice = "CANCELLED" | "MOVED_AWAY" | "MOVED_HERE"

export type DatedClass<T> = T & { notice?: ClassNotice; change?: IClassChange }

const DAYS: DayOfWeek[] = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
]

/** The date on the calendar of this computer */
export const toDateKey = (date: Date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-")

const weekdayOf = (dateKey: string) =>
  DAYS[new Date(`${dateKey}T00:00:00Z`).getUTCDay()]

/** "Mon, 4 Jan" */
export const shortDate = (dateKey: string) =>
  new Date(`${dateKey}T00:00:00Z`).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
  })

/** The weekly classes of a date, with what was cancelled or moved for that date */
export function classesOnDate<T extends WeeklyClass>(
  classes: T[],
  dateKey: string
): DatedClass<T>[] {
  const day = weekdayOf(dateKey)

  return classes.flatMap((item) => {
    const result: DatedClass<T>[] = []
    const change = item.changes?.find((c) => c.date === dateKey)

    if (item.day === day) {
      if (!change) result.push(item)
      else {
        result.push({
          ...item,
          change,
          notice: change.status === "CANCELLED" ? "CANCELLED" : "MOVED_AWAY",
        })
      }
    }

    for (const moved of item.changes ?? []) {
      if (moved.status !== "MOVED" || moved.newDate !== dateKey) continue
      result.push({
        ...item,
        day,
        startTime: moved.newStartTime ?? item.startTime,
        endTime: moved.newEndTime ?? item.endTime,
        ...(moved.newClassroom && { classroom: moved.newClassroom }),
        change: moved,
        notice: "MOVED_HERE",
      })
    }
    return result
  })
}

export const takesPlace = ({ notice }: { notice?: ClassNotice }) =>
  notice !== "CANCELLED" && notice !== "MOVED_AWAY"

/** Only the classes that take place, for the coming days */
export function classesInNextDays<T extends WeeklyClass>(
  classes: T[],
  from: Date,
  count = 7
) {
  return Array.from({ length: count }, (_, i) =>
    classesOnDate(
      classes,
      toDateKey(new Date(from.getFullYear(), from.getMonth(), from.getDate() + i))
    ).filter(takesPlace)
  ).flat()
}

/** A class can be changed until it is over. A moved class counts at its new time. */
export function canChangeClass(
  item: DatedClass<ClassScheduleItem>,
  dateKey: string,
  now: Date
) {
  const isAway = item.notice === "MOVED_AWAY"
  const date = (isAway && item.change?.newDate) || dateKey
  const endTime = (isAway && item.change?.newEndTime) || item.endTime
  const today = toDateKey(now)
  return (
    date > today ||
    (date === today &&
      timeToMinutes(endTime) > now.getHours() * 60 + now.getMinutes())
  )
}

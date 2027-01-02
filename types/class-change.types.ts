import type { IClassChange } from "@/lib/class-changes"
import type { ClassScheduleItem } from "@/types/schedule.types"

export interface IFreeTime {
  startTime: string // "02:00 PM"
  endTime: string
  rooms: ClassScheduleItem["classroom"][]
}

export interface IFreeTimes {
  date: string
  /** Why nothing is free, or null */
  reason: string | null
  times: IFreeTime[]
}

export interface IMoveClassPayload {
  newDate: string
  startTime: string
  classroomId: string
  note?: string
}

export interface IClassChangeResult {
  /** Null when the class was put back */
  change: IClassChange | null
  notifiedCount: number
}

export type ClassChangeInput =
  | { action: "cancel"; note?: string }
  | ({ action: "move" } & IMoveClassPayload)
  | { action: "restore" }

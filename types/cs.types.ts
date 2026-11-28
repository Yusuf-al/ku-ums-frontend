import { DayOfWeek } from "./schedule.types"

export interface IClassSchedule {
  offeredCourseId: string
  classroomId: string
  day: string
  startTime: string
  endTime: string
  isActive?: boolean
}

export interface IClassScheduleItem {
  day: DayOfWeek
  classroomId: string
  startTime: string // e.g. "09:00 AM", same format as the single create
  endTime: string
}

export interface ICreateMultipleSchedulesPayload {
  offeredCourseId: string
  schedules: IClassScheduleItem[]
  isActive?: boolean
}

export interface IUpdateClassSchedulePayload {
  day?: DayOfWeek
  classroomId?: string
  startTime?: string
  endTime?: string
}

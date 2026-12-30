import { DayOfWeek } from "./schedule.types"

export interface IClassScheduleItem {
  day: DayOfWeek
  classroomId: string
  startTime: string // e.g. "09:00 AM"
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

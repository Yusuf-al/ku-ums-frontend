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

/** Both undefined = the classes of every year and term */
export interface IClassScheduleQuery {
  academicYear?: string
  academicTerm?: string
}

export interface IBulkSchedulePayload {
  classes: (IClassScheduleItem & { offeredCourseId: string })[]
}

export interface IScheduleDraftCourse {
  id: string
  courseCode: string
  title: string
  credit: number
  isLab: boolean
  academicYear: string
  academicTerm: string
  instructorIds: string[]
  instructors: { id: string; name: string }[]
}

/** Without a day, no place was found and `problem` says why */
export interface IScheduleDraftClass {
  offeredCourseId: string
  minutes: number
  day: DayOfWeek | null
  startTime: string | null
  endTime: string | null
  classroomId: string | null
  problem: string | null
  warning: string | null
}

export interface IScheduleDraft {
  disciplineId: string
  /** Courses that already have classes, so they are not in the draft */
  alreadyScheduled: number
  courses: IScheduleDraftCourse[]
  classes: IScheduleDraftClass[]
}

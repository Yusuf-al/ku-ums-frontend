export const EXAM_TYPES = [
  "MIDTERM",
  "FINAL",
  "QUIZ",
  "LAB",
  "VIVA",
  "IMPROVEMENT",
  "RETAKE",
  "OTHER",
] as const

export type ExamType = (typeof EXAM_TYPES)[number]
export type ExamScheduleStatus = "DRAFT" | "PUBLISHED" | "CANCELLED"
export type CalendarDayType =
  "EXAM_DAY" | "HOLIDAY" | "NON_EXAM_DAY" | "BLOCKED"

export interface IApiEnvelope<T> {
  success: boolean
  message: string
  data: T
}

export interface IExamRoom {
  id: string
  buildingNumber: string
  roomNumber: string
  capacity: number
}

export interface IExamShift {
  startTime: string // "HH:mm"
  endTime: string
}

export interface IExamDiscipline {
  name: string
  code: string
}

export interface IExamCourseOption {
  id: string
  courseCode: string
  title: string
  discipline: IExamDiscipline
  academicYear: string
  academicTerm: string
  studentCount: number
  scheduledExamTypes: ExamType[]
}

export interface IExamScheduleOptions {
  term: { id: string; name: string; startDate: string; endDate: string }
  rooms: IExamRoom[]
  courses: IExamCourseOption[]
}

export interface IExamSession {
  id: string
  title: string | null
  status: ExamScheduleStatus
  examDate: string // "YYYY-MM-DD"
  startTime: string // "HH:mm", university local time
  endTime: string
  room: IExamRoom
  studentCount: number
  courses: {
    offeredCourseId: string
    examType: ExamType
    courseCode: string
    title: string
    discipline: IExamDiscipline
    studentCount: number
  }[]
}

export interface ICreateExamSchedule extends IExamShift {
  title?: string
  roomId: string
  examDate: string
  offeredCourseId: string
  examType: ExamType
}

export interface IGenerateExamRoutine {
  examType: ExamType
  startDate?: string
  endDate?: string
  shifts?: IExamShift[]
}

export interface IGenerateExamResult {
  scheduledCount: number
  sessionCount: number
  unscheduled: {
    offeredCourseId: string
    courseCode: string
    title: string
    discipline: string
    reason: string
  }[]
}

export interface ICalendarDay {
  date: string
  type: CalendarDayType
  title?: string | null
}

export interface IExamRoutineItem {
  examSessionId: string
  examType: ExamType
  examDate: string
  startTime: string
  endTime: string
  room: { buildingNumber: string; roomNumber: string }
  course: { courseCode: string; title: string }
  discipline: IExamDiscipline
}

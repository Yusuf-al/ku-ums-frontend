

export interface IAttendanceBreakdown {
  totalCounted: number
  attended: number
  percentage: number 
  marks: number 
}

export interface IOtherAssessmentItem {
  componentId: string
  name: string
  type: string
  obtained: number
  maxMarks: number
  percentage: number
  selected: boolean // part of the best-two
}

export interface ICourseResultRow {
  studentId: string
  studentUID: string // university UID (backend: studentUID)
  studentName: string
  enrollmentId: string
  offeredCourseId: string

  finalExamMarks: number // out of 60
  attendance: IAttendanceBreakdown // marks out of 10
  otherAssessmentMarks: number // out of 30
  otherAssessments: IOtherAssessmentItem[]

  totalMarks: number // out of 100
  letterGrade: string
  gradePoint: number
  creditsEarned: number

  isFinalized: boolean
  /** may contain the flags MISSING_FINAL_EXAM / ALREADY_FINALIZED plus readable messages */
  warnings: string[]
}

export interface ICourseResultSummary {
  offeredCourseId: string
  offeredCourse: {
    id: string
    courseCode: string
    courseTitle: string
    termName: string
  }
  dryRun: boolean
  processed: number
  persisted: number
  finalized: number
  skippedFinalized: string[]
  skippedNoEnrollment: string[]
  results: ICourseResultRow[]
}

export interface IGenerateCourseResultPayload {
  studentIds?: string[]
  dryRun?: boolean
  finalize?: boolean
  overwriteFinalized?: boolean
}

/** sendResponse envelope */
export interface IApiEnvelope<T> {
  success: boolean
  message: string
  data: T
}

export const WEIGHTS = {
  FINAL_EXAM: 60,
  ATTENDANCE: 10,
  OTHER: 30,
  TOTAL: 100,
} as const

/** Machine flags the backend appends to `warnings` */
export const RESULT_FLAGS = {
  MISSING_FINAL_EXAM: "MISSING_FINAL_EXAM",
  ALREADY_FINALIZED: "ALREADY_FINALIZED",
} as const

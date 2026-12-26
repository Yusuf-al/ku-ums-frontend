import { AssessmentSection } from "./assesment.types"

export interface IAttendanceBreakdown {
  totalCounted: number
  attended: number
  percentage: number
  autoMarks: number // 0-10, from the attendance percentage
  overrideMarks: number | null // 0-10, set by a teacher
  marks: number // the one that counts: override, otherwise auto
  overriddenBy: string | null
  overriddenAt: string | null
}

export interface IAssessmentItem {
  componentId: string
  name: string
  type: string
  section: AssessmentSection | null // null = legacy component, not counted
  obtained: number | null // raw mark; null = not entered
  maxMarks: number
  scaledMarks: number // raw mark scaled to 30
  selected: boolean // best score of its section
}

export interface ISectionScore {
  section: AssessmentSection
  componentId: string | null // null = no mark in this section
  scaledMarks: number // 0-30
}

export interface ICourseResultRow {
  studentId: string
  studentUID: string // university UID (backend: studentUID)
  studentName: string
  enrollmentId: string
  offeredCourseId: string

  finalExamMarks: number | null // out of 60; null = not entered
  attendance: IAttendanceBreakdown // marks out of 10
  assessmentMarks: number // out of 30, average of the two section scores
  sectionScores: ISectionScore[]
  assessments: IAssessmentItem[]

  totalMarks: number // out of 100
  letterGrade: string
  gradePoint: number
  creditsEarned: number

  isFinalized: boolean
  /** reason given by discipline staff when they returned this result */
  returnRemarks: string | null
  /** may contain RESULT_FLAGS plus readable messages */
  warnings: string[]
}

export interface IGradingRules {
  scale: { min: number; letter: string; point: number }[]
  passMinGradePoint: number
}

export interface ICourseResultSummary {
  offeredCourseId: string
  offeredCourse: {
    id: string
    courseCode: string
    courseTitle: string
    termName: string
    credit: number
  }
  grading: IGradingRules
  dryRun: boolean
  processed: number
  persisted: number
  finalized: number
  skippedFinalized: string[]
  skippedNoEnrollment: string[]
  courseWarnings: string[] // set-up problems that affect every student
  results: ICourseResultRow[]
}

export interface IGenerateCourseResultPayload {
  studentIds?: string[]
  dryRun?: boolean
  finalize?: boolean
  overwriteFinalized?: boolean
  /** null removes a saved override; omitted students keep theirs */
  attendanceOverrides?: IStudentMarkInput[]
  /** out of 60; null clears a saved mark; omitted students keep theirs */
  finalExamMarks?: IStudentMarkInput[]
}

export interface IStudentMarkInput {
  studentId: string
  marks: number | null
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
  ASSESSMENT: 30,
  TOTAL: 100,
} as const

/** Machine flags the backend appends to `warnings` */
export const RESULT_FLAGS = {
  MISSING_FINAL_EXAM: "MISSING_FINAL_EXAM",
  MISSING_SECTION_MARK: "MISSING_SECTION_MARK",
  UNASSIGNED_SECTION: "UNASSIGNED_SECTION",
  ALREADY_FINALIZED: "ALREADY_FINALIZED",
} as const

/** The backend keeps rows with one of these in draft */
export const isFinalizeBlocked = (row: ICourseResultRow) =>
  row.warnings.includes(RESULT_FLAGS.MISSING_FINAL_EXAM) ||
  row.warnings.includes(RESULT_FLAGS.UNASSIGNED_SECTION)

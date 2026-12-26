import { TermStatus } from "./term.types"

export type ResultReviewStatus = "PENDING" | "APPROVED" | "RETURNED"

export type DisciplineReviewStatus = "IN_REVIEW" | "SUBMITTED" | "RETURNED"

export interface IReviewDiscipline {
  id: string
  name: string
  code: string
}

export interface IReviewTerm {
  id: string
  name: string
  year: string
  termNo: string
  academicSession: string
  status: TermStatus
  resultsPublishedAt: string | null
}

export interface IReviewCourse {
  resultId: string | null // null = the teacher has not started this result
  courseCode: string
  title: string
  credits: number
  finalExamMarks: number | null // out of 60
  attendanceMarks: number | null // out of 10
  assessmentMarks: number | null // out of 30
  totalMarks: number | null
  letterGrade: string | null
  gradePoint: number | null
  isFinalized: boolean
  returnRemarks: string | null
}

export interface IReviewStudent {
  enrollmentId: string
  studentId: string
  name: string
  academicYear: string | null
  academicTerm: string | null
  reviewStatus: ResultReviewStatus
  reviewedBy: string | null
  reviewedAt: string | null
  remarks: string | null
  /** why the student cannot be approved yet */
  blockers: string[]
  courses: IReviewCourse[]
  termGpa: number | null // provisional
}

export interface IDisciplineReview {
  term: IReviewTerm
  discipline: IReviewDiscipline
  status: DisciplineReviewStatus
  submittedBy: string | null
  submittedAt: string | null
  /** from the super admin, when the discipline was returned */
  remarks: string | null
  canSubmit: boolean
  students: IReviewStudent[]
}

export interface IDisciplineProgress {
  discipline: IReviewDiscipline
  status: DisciplineReviewStatus
  total: number
  approved: number
  returned: number
  submittedBy: string | null
  submittedAt: string | null
  remarks: string | null
}

export interface IReviewOverview {
  term: IReviewTerm
  disciplines: IDisciplineProgress[]
  /** every discipline has submitted */
  isUnlocked: boolean
  isPublished: boolean
}

export interface IReturnStudentPayload {
  resultIds: string[]
  remarks: string
}

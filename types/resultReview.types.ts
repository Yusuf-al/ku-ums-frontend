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
  isCurrent: boolean
  resultsPublishedAt: string | null
}

/** Whom staff contact when a mark has to be checked or changed */
export interface IReviewTeacher {
  id: string
  name: string
  email: string
  phone: string
  isLeadInstructor: boolean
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
  /** lead first; empty once the term is completed */
  teachers: IReviewTeacher[]
}

export interface IReviewStudent {
  enrollmentId: string
  studentId: string
  name: string
  academicYear: string | null
  academicTerm: string | null
  admissionSession: string | null
  reviewStatus: ResultReviewStatus
  reviewedBy: string | null
  reviewedAt: string | null
  remarks: string | null
  /** why the student cannot be approved yet */
  blockers: string[]
  courses: IReviewCourse[]
  termGpa: number | null // provisional
  /** courses the search or the course filter found */
  matchedCourseCodes: string[]
}

/** READY = everything is finalized, so the student can be approved now */
export type ReviewStatusFilter = "ALL" | "READY" | ResultReviewStatus

export interface IReviewQuery {
  /** student name or ID, course code or title */
  searchTerm?: string
  academicYear?: string
  academicTerm?: string
  admissionSession?: string
  courseCode?: string
  status?: string
  page?: number
  limit?: number
}

export interface IReviewFilterOptions {
  academicYears: string[]
  academicTerms: string[]
  admissionSessions: string[]
  courses: { courseCode: string; title: string }[]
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
  /** fingerprint of all results; "approve and submit all" sends it back */
  reviewToken: string
  /** the whole discipline, whatever the filters are */
  summary: Record<ReviewStatusFilter, number>
  /** students per status within the other filters */
  statusCounts: Record<ReviewStatusFilter, number>
  filterOptions: IReviewFilterOptions
  /** one page of the filtered students */
  students: IReviewStudent[]
  meta: { page: number; limit: number; total: number; totalPages: number }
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

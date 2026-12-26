import { AssessmentSection } from "./assesment.types"

export interface IApiResponse<T> {
  success: boolean
  message: string
  data: T
}

export interface ITermInfo {
  id: string
  name: string
  year: string
  termNo: string
  academicSession: string
}

export interface ICourseResult {
  id: string
  offeredCourseId: string | null // null once the term is completed
  courseCode: string
  title: string
  credits: number
  finalExamMarks: number | null // out of 60; null = not entered
  attendanceMarks: number | null // out of 10; null = result not generated yet
  totalMarks: number | null
  gradePoint: number | null
  letterGrade: string | null
  creditsEarned: number | null
  isFinalized: boolean
  finalizedAt: string | null
  /** only when ?includeAssessments=true, sorted by displayOrder */
  assessments?: IAssessmentMark[]
}

export interface IAssessmentMark {
  id: string
  componentId: string
  name: string
  type: string
  maxMarks: number
  section: AssessmentSection | null
  isRequired: boolean
  displayOrder: number
  marksObtained: number | null
  remarks: string | null
  evaluatedAt: string | null
}

export interface ITermSummary {
  termGpa: number | null
  cumulativeGpa: number | null // as of this term
  creditsAttempted: number | null
  creditsEarned: number | null
  resultPublishedAt: string | null
}

export interface ITermResult {
  status: "PUBLISHED" | "DRAFT"
  isProvisional: boolean
  term: ITermInfo
  courses: ICourseResult[]
  summary: ITermSummary
}

export interface ITermHistoryItem {
  termId: string
  termName: string
  year: string
  termNo: string
  termGpa: number
  cumulativeGpa: number
  creditsAttempted: number
  creditsEarned: number
  resultPublishedAt: string
}

export interface ICumulativeResult {
  cumulativeGpa: number
  totalCreditsAttempted: number
  totalCreditsEarned: number
  academicStanding: string
  terms: ITermHistoryItem[]
}

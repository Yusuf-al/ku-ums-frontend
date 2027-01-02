import {
  AssessmentSection,
  AssessmentStatus,
  AssessmentType,
} from "./assesment.types"
import { Quiz } from "./quiz.types"

export interface IUpdateCourseAssessment {
  name?: string
  type?: AssessmentType
  maxMarks?: number
  section?: AssessmentSection | null
  isRequired?: boolean
  displayOrder?: number
  status?: AssessmentStatus
}

export interface IMarkInput {
  studentId: string
  marksObtained?: number | null
  remarks?: string | null
}

// ---------- API response ----------

export interface CourseAssessment {
  id: string
  offeredCourseId: string
  name: string
  type: AssessmentType | string
  maxMarks: number | string
  section: AssessmentSection | null
  isRequired: boolean
  displayOrder: number
  status: AssessmentStatus | string
  createdAt: string
  updatedAt: string
  quiz?: Quiz
}

export interface AssessmentStudent {
  studentId: string
  userId: string
  uid: string
  name: string
  /** Missing while the backend is older than this page */
  profileImage?: string | null
  studentCourseResultId: string
  isFinalized: boolean
  markId: string | null
  marksObtained: number | string | null
  remarks: string | null
  evaluatedAt: string | null
  /** null: the student has not opened the quiz, or the assessment is no quiz */
  quizAttemptStatus: "IN_PROGRESS" | "SUBMITTED" | "EXPIRED" | null
}

export interface CourseAssessmentData {
  assessment: CourseAssessment
  offeredCourse: {
    id: string
    course: {
      title: string
      courseCode: string
      credit: string | number
    }
  }
  students: AssessmentStudent[]
}

export interface ApiResponse<T> {
  message?: string
  data: T
}

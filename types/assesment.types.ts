export type AssessmentType =
  | "CONTINUOUS_ASSESSMENT"
  | "ATTENDANCE"
  | "MIDTERM"
  | "FINAL_EXAM"
  | "QUIZ"
  | "ASSIGNMENT"
  | "PRESENTATION"
  | "LAB"
  | "VIVA"
  | "OTHER"

/** null for section-exempt types: ATTENDANCE, MIDTERM, FINAL_EXAM */
export type AssessmentSection = "SECTION_1" | "SECTION_2"

export type AssessmentStatus =
  "PLANNED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED"

/** Payload sent to POST /teacher/create-ca/:courseId */
export interface ICreateCourseAssessment {
  name: string
  type: AssessmentType
  maxMarks: number
  section: AssessmentSection | null
  isRequired?: boolean
  displayOrder?: number
  status?: AssessmentStatus
}

/** Decimal columns come back from the API as strings ("20"), so allow both. */
export interface CourseAssessmentComponent {
  id: string
  name: string
  maxMarks: number | string
  section: AssessmentSection | null
  type: AssessmentType | string
  status: AssessmentStatus | string
}

export interface AssignedCourseStudent {
  registration: {
    student: {
      id: string
      user: {
        id: string
        name: string
        uid: string
      }
    }
  }
}

export interface AssignedCourseData {
  id: string
  academicTerm: string
  academicYear: string
  status: string
  isCompulsory: boolean
  discipline: {
    id: string
    name: string
    code: string
  }
  course: {
    title: string
    courseCode: string
    credit: string | number
  }
  term: {
    id: string
    year: string
    academicSession: string
    name: string
  }
  assessmentComponents: CourseAssessmentComponent[]
  studentRegistrations: AssignedCourseStudent[]
  chatGroup: { id: string } | null
}

export interface ITeacherAssessment {
  id: string
  name: string
  type: string
  section: AssessmentSection | null
  maxMarks: string | number
  status: "IN_PROGRESS" | "COMPLETED" | "PENDING" | string
  offeredCourseId: string
  offeredCourse: {
    disciplineId: string
    discipline: {
      name: string
      code: string
    }
    academicTerm: string
    academicYear: string
    courseId: string
    course: {
      title: string
      courseCode: string
    }
  }
}

export interface IStudentAssessment {
  id: string
  offeredCourseId: string
  name: string
  type: AssessmentType
  maxMarks: string | number
  section: AssessmentSection | null
  isRequired: boolean
  displayOrder: number
  status: AssessmentStatus
  createdAt: string
  updatedAt: string

  quiz: {
    id: string
    startAt: string
    endAt: string
    status: "PUBLISHED" | "CLOSED"
    /** The student took the quiz and the teacher closed it */
    canSeeAnswers: boolean
  } | null

  offeredCourse: {
    id: string
    course: {
      courseCode: string
      title: string
    }
  }
}

export interface IStudentAssessmentsResponse {
  message: string
  data: IStudentAssessment[]
}

export interface ITeacherAssessmentsResponse {
  message: string
  data: ITeacherAssessment[]
}

export interface ApiResponse<T> {
  message?: string
  data: T
}

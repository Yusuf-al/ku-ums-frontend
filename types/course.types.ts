import { TermStatus } from "./term.types"
import { AssessmentSection } from "./assesment.types"
import { AssignedCourseStudent } from "./student.type"

export type CourseStatus = "ACTIVE" | "ARCHIVED" | "INACTIVE"

export type OfferedCourseStatus =
  "PLANNED" | "OPEN" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED"

export interface ICourse {
  id: string
  courseCode: string
  title: string
  description: string | null
  credit: string | number
  type?: string | null
  /** Offered in the current active term. Worked out by the backend */
  isOffered: boolean
  status: CourseStatus
  disciplineId?: string
  discipline: {
    name: string
    code: string
  }
}

export interface ICourseTerm {
  id: string
  name: string
  year: number
  termNo: number
  academicSession: string
  status?: TermStatus
}

export interface IOfferCoursePayload {
  courseId: string
  termId: string
}

export interface IUpdateCourse {
  courseCode?: string
  title?: string
  description?: string | null
  credit?: number
  disciplineId: string
  status?: CourseStatus
}

export interface IOfferedCourseFilters {
  academicYear?: string
  academicTerm?: string
  disciplineId?: string
  termId?: string
  page?: number
  limit?: number
  sortBy?: string
  sortOrder?: "asc" | "desc"
}

export interface IInstructor {
  id: string
  name: string
  designation?: string
  email?: string
  profileImage?: string | null
}

export interface IMyAssessmentMark {
  marksObtained: number
  remarks: string | null
  evaluatedAt: string | null
}

export interface IClassSchedule {
  id: string
  day: string
  startTime: string
  endTime: string
  classroom?: {
    roomNo: string
    floorNo: string
    title: string
    academicBuilding?: {
      name: string
      location: string
    }
  }
}

export interface IRegisteredCourseAssessment {
  id: string
  name: string
  maxMarks: number
  section: AssessmentSection | null
  status: string
  myMark: IMyAssessmentMark | null
  type: string
}

export interface IRegisteredCourse {
  id: string
  academicTerm: string
  academicYear: string
  status: string

  instructorIds: string[]

  instructors?: IInstructor[]
  course: {
    id: string
    courseCode: string
    title: string
    credit: string | number
  }
  discipline: {
    name: string
    code: string
  }
  term: {
    termNo: string | number
    name: string
    academicSession: string
    year: string | number
  }
  assessmentComponents: IRegisteredCourseAssessment[]
  classSchedules: IClassSchedule[]
  chatGroup: unknown
}

export interface OfferedCourseInstructorItem {
  teacher: {
    id: string
    employeeOId: string
    designation: string
    school?: { name: string } | null
    discipline?: { name: string; code: string } | null
    user: { name: string }
  }
}

export interface OfferedCourseDetails {
  id: string
  termId: string
  academicTerm: string
  academicYear: string
  instructorIds: string[]
  status: string
  isCompulsory: boolean
  disciplineId?: string
  discipline: {
    id: string
    name: string
    code: string
  }
  course: {
    title: string
    courseCode: string
    credit: string | number
    disciplineId?: string
    discipline?: {
      name: string
      code: string
    }
  }
  term: {
    id: string
    year: string
    academicSession: string
    name: string
  }
  instructors: OfferedCourseInstructorItem[]
  studentRegistrations: AssignedCourseStudent[]
  chatGroup: unknown
}

export interface ICreateCourseAssessment {
  name: string
  type: string
  maxMarks: number
  section: AssessmentSection | null
  isRequired?: boolean
  displayOrder?: number
  status?: string
}

export interface ICourseQuery {
  searchTerm?: string
  discipline?: string
  credit?: string
  type?: string
  isOffered?: boolean
  status?: string
  page?: number
  limit?: number
  sortBy?: string
  sortOrder?: "asc" | "desc"
}

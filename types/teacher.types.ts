import {
  AssessmentSection,
  AssessmentStatus,
  AssessmentType,
} from "./assesment.types"
import { IClassSchedule } from "./course.types"

export enum Designation {
  LECTURER = "LECTURER",
  ASSISTANT_PROFESSOR = "ASSISTANT_PROFESSOR",
  ASSOCIATE_PROFESSOR = "ASSOCIATE_PROFESSOR",
  PROFESSOR = "PROFESSOR",
  GUEST_LECTURER = "GUEST_LECTURER",
}

export type AccountStatus = "ACTIVE" | "ON_LEAVE" | "RESIGNED" | "TERMINATED"

export interface User {
  name: string
  email: string
  status: AccountStatus | string
  phone: string
  profileImage: string
}

export interface School {
  id: string
  name: string
  code: string
}

export interface Discipline {
  id: string
  name: string
  code: string
}

export interface ITeacherProfile {
  id: string
  userId: string
  employeeOId: string
  fatherName: string
  motherName: string
  district: string
  upazilla: string
  address: string
  designation: Designation | string
  dateOfBirth: string // ISO 8601 string
  joiningDate: string // ISO 8601 string
  employmentStatus: AccountStatus | string
  officeLocation: string
  schoolId: string
  disciplineId: string
  createdAt: string // ISO 8601 string
  updatedAt: string // ISO 8601 string;
  user: User
  school: School
  discipline: Discipline
}

export interface ICreateTeacher {
  userId: string

  fatherName: string
  motherName: string

  district: string
  upazilla: string
  address?: string

  designation: string

  dateOfBirth: string | Date
  joiningDate?: string | Date

  schoolId: string
  disciplineId: string

  officeLocation?: string
}

export interface ITeacherQuery {
  searchTerm?: string
  name?: string
  designation?: Designation
  school?: string
  discipline?: string
  status?: AccountStatus

  page?: number
  limit?: number
  sortBy?: string
  sortOrder?: "asc" | "desc"
}

export interface ITeachersResponse {
  data:
    ITeacherProfile[] | { data: ITeacherProfile[]; meta?: { total?: number } }
}

export interface ITeacherAssignedCourse {
  id: string
  status: string
  isCompulsory: boolean
  course: {
    id: string
    courseCode: string
    title: string
    credit: string
    discipline: {
      name: string
      code: string
    }
  }
  discipline: {
    id: string
    name: string
    code: string
  }
  term: {
    id: string
    name: string
    year: string
    academicSession: string
    isCurrent: boolean
  }
  classSchedule: IClassSchedule
  assessmentComponents: {
    offeredCourse: {
      id: string
      course: {
        id: string
        title: string
      }
    }
    name: string
    maxMarks: string
    section: AssessmentSection | null
    type: AssessmentType
    status: AssessmentStatus
  }[]
  enrolledStudentsCount: number
}

export interface ITeacherAssignedCoursesResponse {
  message: string
  data: ITeacherAssignedCourse[]
}

export interface ITeacherAssignedStudentsQuery {
  page?: number
  limit?: number
  courseId?: string
}

export interface ITeacherAssignedStudent {
  id: string
  user: {
    id: string
    uid: string
    name: string
    email: string
    phone?: string | null
    profileImage?: string | null
    status: string
  }
  courses: {
    offeredCourseId: string
    course: {
      id: string
      courseCode: string
      title: string
      credit: number
    }
    discipline: {
      id: string
      name: string
      code: string
    }
    term: {
      id: string
      name: string
      academicSession: string
    }
    /** percentage is null until the first class is held */
    attendance: {
      totalClasses: number
      totalPresent: number
      percentage: number | null
    }
  }[]
  totalAssignedCourses: number
  /** null until the first result is published */
  cumulativeGpa: number | null
}

export interface ITeacherAssignedStudentsResponse {
  success: boolean
  statusCode: number
  message: string
  meta: {
    page: number
    limit: number
    total: number
    totalPage: number
  }
  data: ITeacherAssignedStudent[]
}

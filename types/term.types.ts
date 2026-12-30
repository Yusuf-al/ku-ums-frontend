import type { IManagedPayment } from "./payment.types"

export type TermStatus =
  "CANCELLED" | "COMPLETED" | "IN_PROGRESS" | "PLANNED" | "REGISTRATION_OPEN"

export interface ITerm {
  id: string
  year: string
  termNo: string
  academicSession: string
  name: string
  startDate: Date | string
  endDate?: Date | string | null
  registrationStart?: Date | string | null
  registrationEnd?: Date | string | null
  status?: TermStatus
  isCurrent?: boolean
  resultsPublishedAt?: string | null
  completedAt?: string | null
}

/** Must match TERM_TRANSITIONS in the backend. COMPLETED has its own action. */
export const TERM_TRANSITIONS: Record<TermStatus, TermStatus[]> = {
  PLANNED: ["REGISTRATION_OPEN", "CANCELLED"],
  REGISTRATION_OPEN: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["REGISTRATION_OPEN", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
}

/** Statuses in which courses can be offered */
export const OFFERABLE_TERM_STATUSES: TermStatus[] = [
  "PLANNED",
  "REGISTRATION_OPEN",
  "IN_PROGRESS",
]

export interface ITermCompletionCheck {
  termId: string
  canComplete: boolean
  blockers: string[]
  willDelete: {
    offeredCourses: number
    classSchedules: number
    classSessions: number
    examSessions: number
    assessments: number
    chatGroups: number
    chatMessages: number
    chatFiles: number
    registrations: number
    resultReviews: number
    studentAlerts: number
  }
  willKeep: {
    publishedResults: number
    /** Only while the payment module is on */
    paymentSlips?: number
  }
}

export interface ICompletedTerm {
  /** Uploaded chat files on Cloudinary, deleted after the database clean-up */
  chatFiles: { deleted: number; failed: number }
}

export interface IUpdateTerm {
  year?: string
  termNo?: string
  academicSession?: string
  name?: string
  startDate?: Date | string
  endDate?: Date | string | null
  registrationStart?: Date | string | null
  registrationEnd?: Date | string | null
  status?: TermStatus
  isCurrent?: boolean
}

export interface IUpdateTermPayload {
  startDate: string
  endDate: string | null
  registrationStart: string | null
  registrationEnd: string | null
  status: TermStatus
}

export interface ITermRegistrationPayload {
  studentId: string
  academicTermId: string
  academicSession: string
  academicYear: string
  academicRegTerm: string
  courses: {
    id: string
  }[]
}

export interface IRegistrationTerm {
  id: string
  name: string
  academicSession: string
  status?: TermStatus
  isCurrent?: boolean
  registrationStart?: string | null
  registrationEnd?: string | null
}

export interface IOfferedCourse {
  id: string
  isCompulsory: boolean
  course: {
    id: string
    courseCode: string
    title: string
    credit: number
  }
}

export type TermRegistrationStatus =
  "APPROVED" | "CANCELLED" | "DRAFT" | "PENDING" | "REJECTED"

export interface IRegistrationRequest {
  id: string
  status: TermRegistrationStatus
  academicRegTerm: string
  academicYear: string
  registeredAt: string | null

  academicTerm: {
    academicSession: string
    name: string
    termNo: string
  }

  student: {
    id: string
    studentId: string
    user: {
      name: string
    }
    discipline: {
      name: string
      code: string
    }
  }

  courses: {
    offeredCourse: {
      course: {
        title: string
        courseCode: string
        credit: number | string
      }
    }
  }[]

  /** Missing while payments are off. null = registered before they were switched on */
  payment?: IManagedPayment | null
}

export interface IRegistrationRequestQuery {
  page?: number
  limit?: number
  searchTerm?: string
  academicYear?: string
  academicTerm?: string
  status?: string
  disciplineId?: string
}

export interface IRegistrationRequestResponse {
  message: string
  data: IRegistrationRequest[]
}

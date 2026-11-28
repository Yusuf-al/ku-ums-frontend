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
  endDate?: string
  registrationStart?: string
  registrationEnd?: string
  status: TermStatus
  isCurrent: boolean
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

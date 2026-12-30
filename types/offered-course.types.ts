export type OfferedCourseStatus =
  "PLANNED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED" | "ACTIVE" | "INACTIVE"

export interface IOfferedCourse {
  id: string
  disciplineId: string
  termId: string
  courseId: string
  academicTerm: string
  academicYear: string
  instructorIds: string[]
  capacity: number | null
  isCompulsory: boolean
  status: OfferedCourseStatus | string
  createdAt: string
  updatedAt: string
  course: {
    id: string
    courseCode: string
    title: string
    credit: string | number
    discipline?: {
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
    termNo: string | number
    name: string
    academicSession: string
    year: string | number
  }
  chatGroup?: unknown
  _count?: { studentRegistrations: number; classSchedules: number }
}

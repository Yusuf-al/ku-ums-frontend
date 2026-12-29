/** null = no term is running */
export type DashboardTerm = {
  id: string
  name: string
  academicSession: string
} | null

/** Everything is about the staff member's own discipline */
export interface IStaffDashboard {
  discipline: { name: string }
  term: DashboardTerm
  totals: {
    teachers: number
    students: number
    offeredCourses: number
    pendingRegistrations: number
  }
  attention: {
    lowAttendance: number
    openChangeRequests: number
    resultsToReview: number
  }
  studentStatus: {
    AT_RISK: number
    WATCH: number
    ON_TRACK: number
    NO_DATA: number
  }
}

interface IDisciplineName {
  id: string
  name: string
}

export interface ISuperAdminDashboard {
  term: DashboardTerm
  totals: {
    students: number
    teachers: number
    staff: number
    offeredCourses: number
  }
  studentsByDiscipline: (IDisciplineName & { students: number })[]
  registrations: { PENDING: number; APPROVED: number; REJECTED: number }
  attendanceByDiscipline: (IDisciplineName & { percentage: number })[]
  /** Oldest term first */
  gpaByTerm: {
    termId: string
    name: string
    academicSession: string
    averageGpa: number
    students: number
  }[]
  waiting: {
    announcements: number
    resultSubmissions: { waiting: number; total: number }
    busPhones: number
  }
}

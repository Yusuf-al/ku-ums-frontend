import type { AttendanceLevel } from "@/lib/attendance.utils"
import type { IReviewFilterOptions, IReviewQuery } from "./resultReview.types"

export type StudentReportStatus = "AT_RISK" | "WATCH" | "ON_TRACK" | "NO_DATA"

/** The tabs. LOW_ATTENDANCE and WEAK_ASSESSMENT together make up AT_RISK */
export type StudentReportTab =
  "ALL" | StudentReportStatus | "LOW_ATTENDANCE" | "WEAK_ASSESSMENT"

/** Values are null until a class was held */
export interface IReportAttendance {
  attended: number
  totalClasses: number
  percentage: number | null
  marks: number | null // out of 10
  level: AttendanceLevel | null
}

export interface IReportSection {
  section: "SECTION_1" | "SECTION_2"
  isAssessed: boolean // somebody in the course has a mark in it
  marks: number | null // the best one, out of 30
}

export interface IReportAssessmentItem {
  componentId: string
  name: string
  section: "SECTION_1" | "SECTION_2" | null
  obtained: number | null
  maxMarks: number
  /** The best one of its section, which is the one that counts */
  selected: boolean
}

export interface IReportCourse {
  offeredCourseId: string
  courseCode: string
  title: string
  attendance: IReportAttendance
  assessment: {
    sections: IReportSection[]
    marks: number | null // out of 30, over the sections assessed so far
    level: AttendanceLevel | null
    items: IReportAssessmentItem[]
  }
}

export interface IReportStudent {
  id: string
  studentId: string
  name: string
  /** Missing while the backend is older than this page */
  profileImage?: string | null
  academicYear: string | null
  academicTerm: string | null
  admissionSession: string | null
  /** Only the course that was filtered or searched for, if any */
  courses: IReportCourse[]
  attendance: IReportAttendance
  assessment: { marks: number | null; level: AttendanceLevel | null }
  status: StudentReportStatus
  lastNotifiedAt: string | null
}

export interface IStudentReport {
  /** null = no term is running */
  term: { id: string; name: string; academicSession: string } | null
  /** students per tab within the other filters */
  statusCounts: Record<StudentReportTab, number>
  filterOptions: IReviewFilterOptions
  students: IReportStudent[]
  meta: { page: number; limit: number; total: number; totalPages: number }
}

/** The same filters as the result review; `status` is a StudentReportTab */
export type IStudentReportQuery = IReviewQuery

export type StudentAlertTopic = "ATTENDANCE" | "ASSESSMENT" | "OVERALL_STUDY"

export interface INotifyStudentPayload {
  topic: StudentAlertTopic
  message: string
}

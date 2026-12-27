import { StudentProfile } from "@/components/shared/studentProfile/student-profile.types"
import { TeacherProfile } from "@/components/shared/teacherProfile/teacher-profile.types"
import { UserRole } from "./user.types"

/* -------------------------------------------------------------------------- */
/*  Change requests                                                           */
/* -------------------------------------------------------------------------- */

export type ProfileField =
  | "name"
  | "email"
  | "phone"
  | "fatherName"
  | "motherName"
  | "dateOfBirth"
  | "district"
  | "upazilla"
  | "address"
  | "officeLocation"
  // staff profile, super admin only
  | "jobTitle"
  | "employmentStatus"
  | "disciplineId"

export type ProfileValues = Partial<Record<ProfileField, string>>

/** PENDING -> APPROVED (staff may edit once) -> COMPLETED */
export type ChangeRequestStatus =
  "PENDING" | "APPROVED" | "REJECTED" | "COMPLETED" | "CANCELLED"

export interface IProfileChange {
  field: ProfileField
  from: string | null
  to: string | null
}

export interface IChangeRequest {
  id: string
  status: ChangeRequestStatus
  reason: string
  changes: IProfileChange[]
  /** What staff saved; it can differ from what was asked */
  appliedChanges: IProfileChange[] | null
  reviewedBy: string | null
  reviewedAt: string | null
  reviewRemarks: string | null
  completedBy: string | null
  completedAt: string | null
  createdAt: string
}

export interface IDisciplineChangeRequest extends IChangeRequest {
  requester: {
    uid: string | null
    name: string
    role: UserRole
    profileImage: string | null
    profileId: string | null
  }
}

export interface IPaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface IDisciplineChangeRequests {
  data: IDisciplineChangeRequest[]
  meta: IPaginationMeta
}

export interface IChangeRequestQuery {
  status?: string
  page?: number
  limit?: number
}

export interface ICreateChangeRequest {
  reason: string
  changes: ProfileValues
}

export interface IApplyChangeRequest {
  requestId: string
  changes: ProfileValues
}

/* -------------------------------------------------------------------------- */
/*  Student                                                                   */
/* -------------------------------------------------------------------------- */

export interface IResultCardCourse {
  id: string
  courseCode: string
  title: string
  credits: number
  totalMarks: number | null
  gradePoint: number | null
  letterGrade: string | null
  creditsEarned: number
}

export interface IResultCardTerm {
  term: {
    id: string
    name: string
    year: string
    termNo: string
    academicSession: string
  }
  termGpa: number
  cumulativeGpa: number
  creditsAttempted: number
  creditsEarned: number
  resultPublishedAt: string
  courses: IResultCardCourse[]
}

/** Published results only */
export interface IResultCard {
  cumulativeGpa: number | null // null = nothing published yet
  totalCreditsAttempted: number
  totalCreditsEarned: number
  academicStanding: string | null
  terms: IResultCardTerm[] // oldest first
}

export interface ICompletedCourse extends IResultCardCourse {
  termName: string
}

export interface IStudentFullProfile extends StudentProfile {
  resultCard: IResultCard
  completedCredits: number
  completedCourses: ICompletedCourse[]
  openRequest: IChangeRequest | null
}

/* -------------------------------------------------------------------------- */
/*  Teacher                                                                   */
/* -------------------------------------------------------------------------- */

export interface IAssignedClass {
  id: string
  status: string
  academicYear: string
  academicTerm: string
  isLeadInstructor: boolean
  course: { courseCode: string; title: string; credit: string }
  discipline: { id: string; name: string; code: string }
  term: { id: string; name: string; academicSession: string }
  classSchedules: {
    id: string
    day: string
    startTime: string
    endTime: string
    classroom: { roomNo: string; title: string }
  }[]
}

export interface ITeacherFullProfile extends TeacherProfile {
  assignedCourses: IAssignedClass[]
  openRequest: IChangeRequest | null
}

/* -------------------------------------------------------------------------- */
/*  Staff and super admin                                                     */
/* -------------------------------------------------------------------------- */

export interface IAccount {
  name: string
  email: string
  phone: string
  status: string
  isEmailVerified: boolean
  isPhoneVerified: boolean
  profileImage: string | null
}

interface INameAndCode {
  id: string
  name: string
  code: string
}

export interface IStaffListItem {
  id: string
  employeeNumber: string
  jobTitle: string
  employmentStatus: string
  user: IAccount
  discipline: INameAndCode
  school: INameAndCode
}

export interface IStaffFullProfile extends IStaffListItem {
  userId: string
  disciplineId: string
  fatherName: string
  motherName: string
  district: string
  upazilla: string
  address: string | null
  dateOfBirth: string
  joiningDate: string | null
}

export interface IStaffList {
  data: IStaffListItem[]
  meta: IPaginationMeta
  /** All staff, whatever the filters are */
  countByStatus: Partial<Record<string, number>>
}

export interface IStaffListQuery {
  searchTerm?: string
  status?: string
  page?: number
  limit?: number
}

export interface IAdminProfile extends IAccount {
  id: string
  uid: string | null
  role: UserRole
  createdAt: string
}

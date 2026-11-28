export type UserRole = "STUDENT" | "STAFF" | "TEACHER" | "SUPER_ADMIN"

export interface IBaseAuthPayload {
  id: string
  uid: string
  name: string
  role: UserRole
  disciplineId?: string
  accessList?: string[]
}

export interface IStudentJwtpayload extends IBaseAuthPayload {
  sid: string
  email?: string
  discipline?: string
  admissionSession?: string
  role: "STUDENT"
}

export interface ITeacherJwtpayload extends IBaseAuthPayload {
  tid: string
  email: string
  discipline?: string
  school?: string
  role: "TEACHER"
}

export interface IStaffJwtpayload extends IBaseAuthPayload {
  staffId: string
  email: string
  discipline?: string
  school?: string
  role: "STAFF"
}

export interface ISuperAdminJwtpayload extends IBaseAuthPayload {
  role: "SUPER_ADMIN"
}

export type AuthUser =
  | IStudentJwtpayload
  | ITeacherJwtpayload
  | IStaffJwtpayload
  | ISuperAdminJwtpayload

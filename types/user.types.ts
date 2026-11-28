export type UserRole = "STUDENT" | "TEACHER" | "STAFF" | "SUPER_ADMIN"

export interface IUser {
  id?: string
  name: string
  email: string
  passwordHash?: string
  phone: string
  profileImage?: File | null
  role: UserRole
  status?: string
}

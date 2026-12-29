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

interface IWithDiscipline {
  discipline: { name: string } | null
}

/** Response of /user/user-data: only the profile of the user's own role is set */
export interface ICurrentUser {
  id: string
  uid: string | null
  name: string
  role: UserRole
  profileImage: string | null
  student: IWithDiscipline | null
  teacher: IWithDiscipline | null
  staffProfile: IWithDiscipline | null
}

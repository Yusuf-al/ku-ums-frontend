import { IStudentPastAcademicProfile } from "@/app/(staff-dashboard)/staff/_components/create-student/types"

export interface IStudentQuery {
  searchTerm?: string
  name?: string
  studentId?: string
  district?: string
  upazilla?: string
  discipline?: string
  admissionSession?: string
  academicYear?: string
  academicTerm?: string
  status?: string
  page?: number
  limit?: number
  sortBy?: string
  sortOrder?: "asc" | "desc"
}

export interface IStudentProfile {
  fatherName: string
  motherName: string
  district: string
  upazilla: string
  address: string
  discipline: string
  dateOfBirth: string
  admissionDate: string
  admissionSession: string
  termRegistrations: unknown
  pastAcademicProfile: IStudentPastAcademicProfile[]
}

export interface AssignedCourseStudent {
  id: string
  registeredAt: string
  registration: {
    id: string
    student: {
      id: string
      studentId: string
      admissionSession: string
      discipline: {
        id: string
        name: string
        code: string
      }
      user: {
        name: string
        email: string
        phone: string
        profileImage: string
      }
    }
  }
}

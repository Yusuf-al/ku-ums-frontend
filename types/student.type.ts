// import { IStudentPastAcademicProfile } from "@/app/(staff-dashboard)/staff/_components/create-student/types"

// export interface IStudentQuery {
//   searchTerm?: string
//   name?: string
//   studentId?: string
//   district?: string
//   upazilla?: string
//   discipline?: string
//   admissionSession?: string
//   academicYear?: string
//   academicTerm?: string
//   status?: string
//   page?: number
//   limit?: number
//   sortBy?: string
//   sortOrder?: "asc" | "desc"
// }

// export interface IStudentProfile {
//   fatherName: string
//   motherName: string
//   district: string
//   upazilla: string
//   address: string
//   discipline: string
//   dateOfBirth: string
//   admissionDate: string
//   admissionSession: string
//   termRegistrations: unknown
//   pastAcademicProfile: IStudentPastAcademicProfile[]
// }

// export interface AssignedCourseStudent {
//   id: string
//   registeredAt: string
//   registration: {
//     id: string
//     student: {
//       id: string
//       studentId: string
//       admissionSession: string
//       discipline: {
//         id: string
//         name: string
//         code: string
//       }
//       user: {
//         name: string
//         email: string
//         phone: string
//         profileImage: string
//       }
//     }
//   }
// }

/* -------------------------------------------------------------------------- */
/*  Queries                                                                   */
/* -------------------------------------------------------------------------- */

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

/** ACTIVE = unblock */
export interface IUpdateStudentStatus {
  studentId: string
  status: "ACTIVE" | "BLOCKED"
}

/* -------------------------------------------------------------------------- */
/*  Past academic results (collected when the student is created)             */
/* -------------------------------------------------------------------------- */

export type StudentExamName =
  "ALIM" | "A_LEVEL" | "DAKHIL" | "DIPLOMA" | "HSC" | "O_LEVEL" | "SSC"

export interface IStudentPastAcademicProfile {
  examName: StudentExamName
  passingYear: number
  gpa: number
  board?: string | null
}

export interface IStudentAcademicProfile {
  examName: "SSC" | "HSC"
  passingYear: number
  gpa: number
  board: string
}

/* -------------------------------------------------------------------------- */
/*  Student profile                                                           */
/* -------------------------------------------------------------------------- */

/**
 * What the staff form collects, and what is kept in the browser draft.
 * A new student has past academic results but no term registrations yet.
 */
export interface IStudentProfileInput {
  fatherName: string
  motherName: string
  district: string
  upazilla: string
  address: string
  discipline: string
  dateOfBirth: string
  admissionDate: string
  admissionSession: string
  pastAcademicProfile: IStudentPastAcademicProfile[]
}

/** Same fields while the form is still being filled in. */
export interface StudentFormData extends Omit<
  IStudentProfileInput,
  "pastAcademicProfile"
> {
  pastAcademicProfile?: IStudentPastAcademicProfile[]
}

/** What the API receives when a student is created: the form data + the user. */
export interface ICreateStudent extends IStudentProfileInput {
  userId: string
}

/** What the API returns. Term registrations are empty until the student registers. */
export interface IStudentProfile extends IStudentProfileInput {
  termRegistrations?: unknown
}

/* -------------------------------------------------------------------------- */
/*  Students assigned to a course                                             */
/* -------------------------------------------------------------------------- */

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

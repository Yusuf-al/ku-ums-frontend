import { StudentProfileFormValues } from "./validation"

export interface StudentFormData {
  fatherName: string
  motherName: string
  district: string
  upazilla: string
  address: string
  discipline: string
  dateOfBirth: string
  admissionDate: string
  admissionSession: string
  pastAcademicProfile?: IStudentPastAcademicProfile[]
}

export const getTodayDate = () => {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, "0")
  const day = String(today.getDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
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
  pastAcademicProfile?: IStudentPastAcademicProfile[]
}

export interface IStudentPastAcademicProfile {
  examName:
    "ALIM" | "A_LEVEL" | "DAKHIL" | "DIPLOMA" | "HSC" | "O_LEVEL" | "SSC"
  passingYear: number
  gpa: number
  board?: string | null
}

const currentYear = new Date().getFullYear()

export const initialStudentFormData: StudentProfileFormValues = {
  admissionSession: `${currentYear}-${currentYear + 1}`,
  discipline: "",
  fatherName: "",
  motherName: "",
  district: "",
  upazilla: "",
  address: "",
  dateOfBirth: "",
  admissionDate: new Date().toISOString().slice(0, 10),

  pastAcademicProfile: [
    {
      examName: "SSC",
      passingYear: currentYear - 2,
      gpa: 0,
      board: "",
    },
    {
      examName: "HSC",
      passingYear: currentYear,
      gpa: 0,
      board: "",
    },
  ],
}

export interface IStudentAcademicProfile {
  examName: "SSC" | "HSC"
  passingYear: number
  gpa: number
  board: string
}

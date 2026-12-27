export interface StudentAcademicRecord {
  examName:
    | "SSC"
    | "HSC"
    | "DAKHIL"
    | "ALIM"
    | "O-LEVEL"
    | "A-LEVEL"
    | "DIPLOMA"
    | string
  passingYear: number
  gpa: string | number
  board?: string | null
}

export interface StudentProfile {
  id: string
  userId: string
  studentId: string
  disciplineId: string
  fatherName: string
  motherName: string
  district: string
  upazilla: string
  address: string | null
  admissionSession: string
  dateOfBirth: string
  admissionDate: string
  status: string
  user: {
    name: string
    email: string
    phone: string | null
    isEmailVerified: boolean
    isPhoneVerified: boolean
    profileImage: string | null
  }
  discipline: {
    name: string
    code: string
  }
  pastAcademicProfile: StudentAcademicRecord[]
}

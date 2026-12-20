import type { StudentProfileFormValues } from "./validation"

export const getTodayDate = () => {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, "0")
  const day = String(today.getDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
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

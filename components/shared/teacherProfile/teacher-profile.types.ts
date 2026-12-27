export interface TeacherProfile {
  id: string
  userId: string
  employeeOId: string
  schoolId: string
  disciplineId: string
  fatherName: string
  motherName: string
  district: string
  upazilla: string
  address: string | null
  designation: string
  dateOfBirth: string
  joiningDate: string
  employmentStatus: string
  officeLocation: string | null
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
  school: {
    name: string
  }
}

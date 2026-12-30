export type StaffPage =
  | "Dashboard"
  | "Teachers"
  | "Students"
  | "Announcements"
  | "Courses"
  | "Attendance Reports"
  | "Settings"

export type Teacher = {
  id: string
  name: string
  department: string
  email: string
  courses: number
  status: "Active" | "On leave"
}

export type Student = {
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
  status: "ACTIVE" | "INACTIVE" | "ARCHIVED" | "BLOCKED"
  createdAt: string
  updatedAt: string

  user: {
    name: string
    email: string
    status: "ACTIVE" | "INACTIVE" | "SUSPENDED"
    phone?: string
    profileImage?: string
  }
  /** The newest term of the student, if any */
  termEnrollments: { term: { academicSession: string } }[]
  discipline: {
    name: string
    code: string
  }
}

export type Announcement = {
  title: string
  detail: string
  date: string
  category: "Academic" | "Event" | "Notice"
}

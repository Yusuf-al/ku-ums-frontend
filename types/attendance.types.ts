export type AttendanceStatus = "PRESENT" | "ABSENT" | "NOT_MARKED"

export interface IAttendanceRecord {
  studentId: string
  status: AttendanceStatus
  remarks?: string
}

export interface ICreateAttendance {
  offeredCourseId: string
  classScheduleId: string
  attendances: IAttendanceRecord[]
}

export interface ICheckMarkedAttendance {
  sessionDate: string
  startTime: string
  endTime: string
  courseId: string
}

export interface IMarkedAttendanceStudent {
  attendanceId: string
  status: Exclude<AttendanceStatus, "NOT_MARKED">
  student: {
    id: string
    studentId: string
  }
}

export interface IDailyAttendance {
  status: string
  classSession: {
    sessionDate: string
    startTime: string
    endTime: string
    classSchedule: {
      id: string
      day: string
      startTime: string
      endTime: string
      offeredCourse: { id: string; course: { title: string } }
    }
  }
}

export interface ICheckMarkedAttendanceResponse {
  alreadyMarked: boolean
  message: string
  session: {
    id: string
    sessionDate: string
    startTime: string
    endTime: string
  } | null
  students: IMarkedAttendanceStudent[]
}

export interface ICourseAttendance {
  courseId: string
  courseCode: string
  courseTitle: string
  totalConductedLectures: number
  totalPresent: number
  totalAbsent: number
  attendancePercentage: number | null
}

export interface IAverageAttendanceData {
  studentId: string
  studentCode: string
  overall: {
    totalCourses: number
    totalConductedLectures: number
    totalPresent: number
    totalAbsent: number
    attendancePercentage: number | null
  }
  courses: ICourseAttendance[]
}

export interface ICourseAttendanceStudent {
  studentId: string // Student.id (same id used by the marks table / IMarkInput)
  studentCode: string // university UID
  name: string
  totalConductedLectures: number
  totalPresent: number
  totalAbsent: number
  attendancePercentage: number
  attendanceMarks: number
}

export interface ICourseAttendanceMarksData {
  offeredCourse: {
    id: string
    courseId: string
    courseCode: string
    courseTitle: string
    academicTerm: string
    academicYear: string
    term: { id: string; name: string }
  }
  summary: {
    totalStudents: number
    maxAttendanceMarks: number
    averageAttendancePercentage: number
    studentsWithFullMarks: number
    studentsWithZeroMarks: number
  }
  students: ICourseAttendanceStudent[]
}

export interface ICourseAttendanceMarksResponse {
  success: boolean
  message: string
  data: ICourseAttendanceMarksData
}

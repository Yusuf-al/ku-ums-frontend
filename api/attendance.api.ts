import apiClinet from "@/lib/apiCilent"
import type {
  ICheckMarkedAttendance,
  ICreateAttendance,
} from "@/types/attendance.types"

export function createAttendanceApi(payload: ICreateAttendance) {
  console.log(payload)

  return apiClinet("/attendance/mark", {
    method: "POST",
    credentials: "include",
    body: JSON.stringify(payload),
  })
}

export function checkMarkedAttendanceApi(
  payload: ICheckMarkedAttendance,
  scheduleId: string
) {
  console.log(payload)

  return apiClinet(`/attendance/check-marked/${scheduleId}`, {
    method: "POST",
    credentials: "include",
    body: JSON.stringify(payload),
  })
}

export function studentDailyAttendanceApi() {
  return apiClinet("/attendance/daily-attendance", {
    credentials: "include",
  })
}
export function studentAverageAttendanceApi() {
  return apiClinet("/attendance/average-attendance", {
    credentials: "include",
  })
}

export function getCourseStudentAttendanceAndMarksApi(offeredCourseId: string) {
  return apiClinet(`/attendance/${offeredCourseId}/students`, {
    credentials: "include",
  })
}

export function getStudentCourseAttendanceHistoryApi(
  offeredCourseId: string,
  studentId: string
) {
  return apiClinet(
    `/attendance/${offeredCourseId}/students/${studentId}/history`,
    { credentials: "include" }
  )
}

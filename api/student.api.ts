import apiClinet from "@/lib/apiCilent"
import { getInitialPassword } from "@/lib/storage"
import {
  ICreateStudent,
  IStudentQuery,
  IUpdateStudentStatus,
} from "@/types/student.type"

export function getAllStudentApi(query?: IStudentQuery | null) {
  return apiClinet(`/student/all`, {
    // credentials: "include",
    query: query ?? undefined,
  })
}

export function createStudentApi(payload: ICreateStudent) {
  return apiClinet("/student/create-student", {
    method: "POST",
    body: JSON.stringify({
      ...payload,
      initialPassword: getInitialPassword(payload.userId),
    }),
  })
}
export function getStudentProfileApi(userID: string) {
  return apiClinet(`/student/${userID}`)
}

export function updateStudentStatusApi({
  studentId,
  status,
}: IUpdateStudentStatus) {
  return apiClinet(`/student/${studentId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  })
}

export function getStudentSelfProfileApi() {
  return apiClinet(`/student/my-profile`, {
    credentials: "include",
  })
}

export function getStudentRegisteredCourseApi() {
  return apiClinet(`/academic-term/registered-courses`, {
    credentials: "include",
  })
}

export function getStudentClassScheduleApi() {
  return apiClinet(`/class-schedule/student/my-class-schedule`, {
    credentials: "include",
  })
}

export function getStudentAssessments() {
  return apiClinet("/student/my-assessments", {
    credentials: "include",
  })
}

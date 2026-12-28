import apiClinet from "@/lib/apiCilent"
import { getInitialPassword } from "@/lib/storage"
import {
  ICreateTeacher,
  ITeacherAssignedStudentsQuery,
  ITeacherQuery,
} from "@/types/teacher.types"

export function createTeacherApi(payload: ICreateTeacher) {
  return apiClinet("/teacher/create-teacher", {
    method: "POST",
    body: JSON.stringify({
      ...payload,
      initialPassword: getInitialPassword(payload.userId),
    }),
  })
}

export function getAllTeacherApi(query?: ITeacherQuery | null) {
  return apiClinet(`/teacher/all`, {
    // credentials: "include",
    query: query ?? undefined,
  })
}

export function getTeacherAssignedStudentsApi(
  query?: ITeacherAssignedStudentsQuery | null
) {
  return apiClinet(`/teacher/assigned-students`, {
    query: query ?? undefined,
  })
}

export function getTeacherProfileApi(teacherID: string) {
  return apiClinet(`/teacher/${teacherID}`)
}

export function getTeacherSelfProfileApi() {
  return apiClinet(`/teacher/my-profile`, {
    credentials: "include",
  })
}

export function getTeacherAssignCoursesApi() {
  return apiClinet(`/teacher/assigned-courses`, {
    credentials: "include",
  })
}

export function getTeacherAssignCourseDataApi(courseId: string) {
  return apiClinet(`/teacher/assigned-course/${courseId}`, {
    credentials: "include",
  })
}

export function getTeacherClassScheduleApi() {
  return apiClinet(`/class-schedule/teacher/my-class-schedule`, {
    credentials: "include",
  })
}

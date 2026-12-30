import apiClinet from "@/lib/apiCilent"
import {
  ICourse,
  ICourseQuery,
  ICreateCourseAssessment,
  IOfferedCourseFilters,
  OfferedCourseStatus,
} from "@/types/course.types"

export function getAllCoursesApi(query?: ICourseQuery | null) {
  return apiClinet("/course/all", {
    credentials: "include",
    query: query ?? undefined,
  })
}

export function updateCourseStatusApi(payload: {
  courseId: string
  status: string
}) {
  return apiClinet("/course/update-status", {
    method: "PATCH",
    body: JSON.stringify(payload),
  })
}
export function offerCourseApi(payload: {
  courseId: string
  disciplineId: string
  termId: string
  academicTerm: string
  academicYear: string
}) {
  return apiClinet("/course/offer-course", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export function getOfferedCoursesApi(query?: IOfferedCourseFilters | null) {
  return apiClinet("/course/offer-courses/all", {
    credentials: "include",
    query: query ?? undefined,
  })
}

export function createNewCourseApi(payload: ICourse) {
  return apiClinet("/course/create-course", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export function getofferedCourseApi(offeredCourseId: string) {
  return apiClinet(`/course/offered-course/${offeredCourseId}`)
}

export function updateOfferedCourseApi({
  id,
  ...payload
}: {
  id: string
  academicYear: string
  academicTerm: string
}) {
  return apiClinet(`/course/offered-course/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  })
}

export function cancelOfferedCourseApi(offeredCourseId: string) {
  return apiClinet(`/course/offered-course/${offeredCourseId}`, {
    method: "DELETE",
  })
}

export function addTeacherToofferedCourseApi(
  offeredCourseId: string,
  payload: { teacherIds: string[]; leadInstructorId?: string }
) {
  return apiClinet(`/course/assign-teacher/${offeredCourseId}`, {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export function removeTeacherfromCourseApi(
  offeredCourseId: string,
  payload: {
    teacherId: string
  }
) {
  return apiClinet(`/course/remove-teacher/${offeredCourseId}`, {
    method: "DELETE",
    body: JSON.stringify(payload),
  })
}

export function createCourseAssessmentApi(
  courseId: string,
  payload: ICreateCourseAssessment
) {
  return apiClinet(`/teacher/create-ca/${courseId}`, {
    method: "POST",
    credentials: "include",
    body: JSON.stringify(payload),
  })
}

export function offerMultipleCoursesApi(payload: {
  courseIds: string[]
  disciplineId: string
  termId: string
  academicTerm: string
  academicYear: string
}) {
  return apiClinet("/course/offer-multiple", {
    method: "POST",
    credentials: "include",
    body: JSON.stringify(payload),
  })
}

export const multipleOfferedCourseStatusUpdateApi = async (payload: {
  ids: string[]
  status: OfferedCourseStatus
}) => {
  return apiClinet(`/course/offer-courses/status/all`, {
    method: "PATCH",
    credentials: "include",
    body: JSON.stringify(payload),
  })
}

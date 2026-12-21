import apiClinet from "@/lib/apiCilent"
import { IMarkInput, IUpdateCourseAssessment } from "@/types/ca.types"

export const courseAssessmentDataApi = async (assesmentId: string) => {
  return apiClinet(`/course-assessment/assessment/${assesmentId}`)
}

export const teacherAssessmentsDataApi = async () => {
  return apiClinet(`/course-assessment/assessment/all`, {
    credentials: "include",
  })
}

export const updateCourseAssessmentDataApi = async (
  assesmentId: string,
  payload: IUpdateCourseAssessment
) => {
  return apiClinet(`/course-assessment/assessment/${assesmentId}`, {
    method: "PATCH",
    credentials: "include",
    body: JSON.stringify(payload),
  })
}

export const inputCourseAssessmentMarksApi = async (
  assesmentId: string,
  payload: { marks: IMarkInput[] }
) => {
  return apiClinet(`/course-assessment/assessment/${assesmentId}/marks`, {
    method: "PUT",
    credentials: "include",
    body: JSON.stringify(payload),
  })
}

export const deleteCourseAssessmentApi = async (assessmentId: string) => {
  return apiClinet(`/course-assessment/assessment/${assessmentId}`, {
    method: "DELETE",
    credentials: "include",
  })
}

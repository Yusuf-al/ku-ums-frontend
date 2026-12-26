import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type {
  ApiResponse,
  CourseAssessmentData,
  IMarkInput,
  IUpdateCourseAssessment,
} from "@/types/ca.types"
import {
  courseAssessmentDataApi,
  deleteCourseAssessmentApi,
  inputCourseAssessmentMarksApi,
  teacherAssessmentsDataApi,
  updateCourseAssessmentDataApi,
} from "@/api/ca.api"

export const courseAssessmentKey = (assessmentId: string) =>
  ["course-assesment-data", assessmentId] as const

export const teacherAssessmentKey = ["course-assesment-data"]

export function useCourseAssessmentData(assessmentId: string) {
  return useQuery({
    queryKey: courseAssessmentKey(assessmentId),
    queryFn: async () =>
      (await courseAssessmentDataApi(
        assessmentId
      )) as ApiResponse<CourseAssessmentData>,
    enabled: Boolean(assessmentId),
    retry: false,
    refetchOnWindowFocus: false,
  })
}

export function useTeacherAssessmentsData() {
  return useQuery({
    queryKey: teacherAssessmentKey,
    queryFn: teacherAssessmentsDataApi,
    retry: false,
    refetchOnWindowFocus: false,
  })
}

export function useUpdateCourseAssessment(assessmentId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: IUpdateCourseAssessment) =>
      updateCourseAssessmentDataApi(assessmentId, payload),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: courseAssessmentKey(assessmentId),
      })
      // the course page lists assessments too (name / section / status)
      queryClient.invalidateQueries({ queryKey: ["assigned-course-data"] })
    },
  })
}

export function useInputCourseAssessmentMarks(assessmentId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: { marks: IMarkInput[] }) =>
      inputCourseAssessmentMarksApi(assessmentId, payload),

    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: courseAssessmentKey(assessmentId),
      }),
  })
}

export function useDeleteCourseAssessment(assessmentId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => deleteCourseAssessmentApi(assessmentId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: courseAssessmentKey(assessmentId),
      })

      // Refresh the course assessment list
      queryClient.invalidateQueries({
        queryKey: ["assigned-course-data"],
      })
    },
  })
}

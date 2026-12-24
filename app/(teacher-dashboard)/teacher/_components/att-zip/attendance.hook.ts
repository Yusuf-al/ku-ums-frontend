import {
  checkMarkedAttendanceApi,
  createAttendanceApi,
  getCourseStudentAttendanceAndMarksApi,
  studentAverageAttendanceApi,
} from "@/api/attendance.api"
import { ICheckMarkedAttendance } from "@/types/attendance.types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

// Single source of truth for query keys, so a mutation can never
// invalidate a key that a query doesn't actually use.
export const ATTENDANCE_KEYS = {
  teacherAttendance: ["teacher-attendance"] as const,
  checkMarked: ["check-marked-attendance"] as const,
  studentAverage: ["student-average-attendance"] as const,
}

export function useCreateAttendance() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createAttendanceApi,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: ATTENDANCE_KEYS.teacherAttendance,
        }),

        queryClient.invalidateQueries({
          queryKey: ATTENDANCE_KEYS.checkMarked,
        }),

        queryClient.invalidateQueries({
          queryKey: ATTENDANCE_KEYS.studentAverage,
        }),
      ]),
    retry: false,
  })
}

export function useCheckedMarkedAttendace(scheduleId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: ICheckMarkedAttendance) =>
      checkMarkedAttendanceApi(payload, scheduleId),

    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: [...ATTENDANCE_KEYS.checkMarked, scheduleId],
        }),
        queryClient.invalidateQueries({
          queryKey: ATTENDANCE_KEYS.teacherAttendance,
        }),
        queryClient.invalidateQueries({
          queryKey: ATTENDANCE_KEYS.studentAverage,
        }),
      ]),
  })
}

export function useAverageAttendance() {
  return useQuery({
    queryKey: ATTENDANCE_KEYS.studentAverage,
    queryFn: studentAverageAttendanceApi,
    retry: false,
    refetchOnWindowFocus: false,
  })
}

export function useCalculateCourseAttendance() {
  return useMutation({
    mutationFn: (offeredCourseId: string) =>
      getCourseStudentAttendanceAndMarksApi(offeredCourseId),
  })
}

import {
  createExamScheduleApi,
  getExamRoomsApi,
  getMyExamRoutineApi,
  getOfferedCourseOptionsApi,
  publishExamScheduleApi,
} from "@/api/exam-schedule.api"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

export const EXAM_ROUTINE_KEYS = {
  all: ["exam-routine"] as const,
  admin: ["exam-routine", "admin"] as const,
  sessions: ["exam-routine", "sessions"] as const,
  offeredCourses: ["exam-routine", "offered-courses"] as const,
  rooms: ["exam-routine", "rooms"] as const,
  myRoutine: ["exam-routine", "my-routine"] as const,
}

export function useOfferedCourseOptions() {
  return useQuery({
    queryKey: EXAM_ROUTINE_KEYS.offeredCourses,
    queryFn: getOfferedCourseOptionsApi,
    retry: false,
  })
}

export function useExamRooms() {
  return useQuery({
    queryKey: EXAM_ROUTINE_KEYS.rooms,
    queryFn: getExamRoomsApi,
    retry: false,
  })
}

export function useMyExamRoutine() {
  return useQuery({
    queryKey: EXAM_ROUTINE_KEYS.myRoutine,
    queryFn: getMyExamRoutineApi,
    retry: false,
  })
}

export function useCreateExamSchedule() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createExamScheduleApi,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: EXAM_ROUTINE_KEYS.admin }),
        queryClient.invalidateQueries({ queryKey: EXAM_ROUTINE_KEYS.sessions }),
        queryClient.invalidateQueries({
          queryKey: EXAM_ROUTINE_KEYS.myRoutine,
        }),
      ]),
    retry: false,
  })
}

export function usePublishExamSchedule() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: publishExamScheduleApi,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: EXAM_ROUTINE_KEYS.admin }),
        queryClient.invalidateQueries({ queryKey: EXAM_ROUTINE_KEYS.sessions }),
        queryClient.invalidateQueries({
          queryKey: EXAM_ROUTINE_KEYS.myRoutine,
        }),
      ]),
    retry: false,
  })
}

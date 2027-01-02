import {
  createExamScheduleApi,
  deleteExamCalendarDayApi,
  deleteExamSessionApi,
  discardExamDraftsApi,
  generateExamRoutineApi,
  getExamCalendarApi,
  getExamScheduleOptionsApi,
  getExamSessionsApi,
  getMyExamRoutineApi,
  publishExamRoutineApi,
  publishExamSessionApi,
  saveExamCalendarApi,
  unpublishExamSessionApi,
} from "@/api/exam-schedule.api"
import {
  ExamType,
  ICalendarDay,
  IExamRoutineItem,
  IExamScheduleOptions,
  IExamSession,
  IGenerateExamResult,
  IGenerateExamRoutine,
} from "@/types/exam-schedule.types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

// Single source of truth for query keys, so a mutation can never
// invalidate a key that a query doesn't actually use.
export const EXAM_KEYS = {
  options: ["exam-schedule-options"] as const,
  sessions: ["exam-sessions"] as const,
  calendar: ["exam-calendar"] as const,
  myRoutine: ["my-exam-routine"] as const,
}

export function useExamScheduleOptions() {
  return useQuery({
    queryKey: EXAM_KEYS.options,
    queryFn: async () => {
      const res = (await getExamScheduleOptionsApi()) as {
        data: IExamScheduleOptions
      }
      return res.data
    },
    retry: false,
    refetchOnWindowFocus: false,
  })
}

export function useExamSessions(examType: ExamType) {
  return useQuery({
    queryKey: [...EXAM_KEYS.sessions, examType],
    queryFn: async () => {
      const res = (await getExamSessionsApi(examType)) as {
        data: IExamSession[]
      }
      return res.data
    },
    retry: false,
    refetchOnWindowFocus: false,
  })
}

export function useExamCalendar() {
  return useQuery({
    queryKey: EXAM_KEYS.calendar,
    queryFn: async () => {
      const res = (await getExamCalendarApi()) as { data: ICalendarDay[] }
      return res.data
    },
    retry: false,
    refetchOnWindowFocus: false,
  })
}

export function useMyExamRoutine() {
  return useQuery({
    queryKey: EXAM_KEYS.myRoutine,
    queryFn: async () => {
      const res = (await getMyExamRoutineApi()) as { data: IExamRoutineItem[] }
      return res.data
    },
    retry: false,
    refetchOnWindowFocus: false,
  })
}

export function useCreateExamSchedule() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createExamScheduleApi,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: EXAM_KEYS.sessions }),
        queryClient.invalidateQueries({ queryKey: EXAM_KEYS.options }),
      ]),
    retry: false,
  })
}

export function useGenerateExamRoutine() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: IGenerateExamRoutine) =>
      (await generateExamRoutineApi(payload)) as {
        message: string
        data: IGenerateExamResult
      },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: EXAM_KEYS.sessions }),
        queryClient.invalidateQueries({ queryKey: EXAM_KEYS.options }),
      ]),
    retry: false,
  })
}

export function usePublishExamRoutine() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: publishExamRoutineApi,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: EXAM_KEYS.sessions }),
        queryClient.invalidateQueries({ queryKey: EXAM_KEYS.myRoutine }),
      ]),
    retry: false,
  })
}

export function useDiscardExamDrafts() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: discardExamDraftsApi,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: EXAM_KEYS.sessions }),
        queryClient.invalidateQueries({ queryKey: EXAM_KEYS.options }),
      ]),
    retry: false,
  })
}

export function usePublishExamSession() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: publishExamSessionApi,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: EXAM_KEYS.sessions }),
        queryClient.invalidateQueries({ queryKey: EXAM_KEYS.myRoutine }),
      ]),
    retry: false,
  })
}

export function useUnpublishExamSession() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: unpublishExamSessionApi,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: EXAM_KEYS.sessions }),
        queryClient.invalidateQueries({ queryKey: EXAM_KEYS.myRoutine }),
      ]),
    retry: false,
  })
}

export function useDeleteExamSession() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteExamSessionApi,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: EXAM_KEYS.sessions }),
        queryClient.invalidateQueries({ queryKey: EXAM_KEYS.options }),
      ]),
    retry: false,
  })
}

export function useSaveExamCalendar() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: saveExamCalendarApi,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: EXAM_KEYS.calendar }),
    retry: false,
  })
}

export function useDeleteExamCalendarDay() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteExamCalendarDayApi,
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: EXAM_KEYS.calendar }),
    retry: false,
  })
}

import {
  createBulkClassSchedulesApi,
  createMultipleClassSchedulesApi,
  deleteClassScheduleApi,
  draftClassScheduleApi,
  getAllClassSchedule,
  getClassScheduleById,
  updateClassScheduleApi,
} from "@/api/cs.api"
import { IClassScheduleQuery, IUpdateClassSchedulePayload } from "@/types/cs.types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

export const classScheduleKey = (classScheduleId: string) =>
  ["assigned-course-data", classScheduleId] as const

export const classScheduleKeys = {
  all: ["all-class-schedule"] as const,
  // Without a filter it is the same list as `all`
  list: (query: IClassScheduleQuery) =>
    query.academicYear || query.academicTerm
      ? ([...classScheduleKeys.all, query] as const)
      : classScheduleKeys.all,
}

export function useClassSchedule(query: IClassScheduleQuery = {}) {
  return useQuery({
    queryKey: classScheduleKeys.list(query),
    queryFn: () => getAllClassSchedule(query),
    placeholderData: (previousData) => previousData,
  })
}

/** For the create and edit forms: a room that was free a minute ago can be taken */
export function useLatestClassSchedule() {
  return useQuery({
    queryKey: classScheduleKeys.all,
    queryFn: () => getAllClassSchedule(),
    refetchOnMount: "always",
  })
}

export function useClassScheduleById(classScheduleId: string) {
  return useQuery({
    queryKey: classScheduleKey(classScheduleId),
    queryFn: async () => await getClassScheduleById(classScheduleId),
    enabled: Boolean(classScheduleId),
    retry: false,
    refetchOnWindowFocus: false,
  })
}

export function useCreateMultipleClassSchedules() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createMultipleClassSchedulesApi,
    // Also after an error: someone else may have just taken the room
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: classScheduleKeys.all })
      void queryClient.invalidateQueries({ queryKey: ["offered-courses"] })
    },
  })
}

export function useDraftClassSchedule() {
  return useMutation({ mutationFn: draftClassScheduleApi })
}

export function useCreateBulkClassSchedules() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createBulkClassSchedulesApi,
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: classScheduleKeys.all })
      void queryClient.invalidateQueries({ queryKey: ["offered-courses"] })
    },
  })
}

export function useUpdateClassSchedule() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      classScheduleId,
      payload,
    }: {
      classScheduleId: string
      payload: IUpdateClassSchedulePayload
    }) => updateClassScheduleApi(classScheduleId, payload),
    onSettled: (_data, _error, { classScheduleId }) => {
      void queryClient.invalidateQueries({ queryKey: classScheduleKeys.all })
      void queryClient.invalidateQueries({
        queryKey: classScheduleKey(classScheduleId),
      })
    },
  })
}

export function useDeleteClassSchedule() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (classScheduleId: string) =>
      deleteClassScheduleApi(classScheduleId),
    onSuccess: (_data, classScheduleId) => {
      queryClient.removeQueries({ queryKey: classScheduleKey(classScheduleId) })
      return queryClient.invalidateQueries({ queryKey: classScheduleKeys.all })
    },
  })
}

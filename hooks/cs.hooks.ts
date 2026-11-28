import {
  createClassScheduleApi,
  createMultipleClassSchedulesApi,
  deleteClassScheduleApi,
  getAllClassSchedule,
  getClassScheduleById,
  updateClassScheduleApi,
} from "@/api/cs.api"
import { IUpdateClassSchedulePayload } from "@/types/cs.types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

const classScheduleKey = (classScheduleId: string) =>
  ["assigned-course-data", classScheduleId] as const

export const classScheduleKeys = {
  all: ["all-class-schedule"] as const,
}

export function useClassSchedule() {
  return useQuery({
    queryKey: classScheduleKeys.all,
    queryFn: () => getAllClassSchedule(),
    placeholderData: (previousData) => previousData,
  })
}

export function useCreateClassSchedule() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createClassScheduleApi,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: classScheduleKeys.all }),
    retry: false,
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
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: classScheduleKeys.all }),
        queryClient.invalidateQueries({ queryKey: ["offered-courses"] }),
      ]),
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
    onSuccess: (_data, { classScheduleId }) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: classScheduleKeys.all }),
        queryClient.invalidateQueries({
          queryKey: classScheduleKey(classScheduleId),
        }),
      ]),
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

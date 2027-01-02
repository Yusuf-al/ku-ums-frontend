import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import {
  cancelClassApi,
  getFreeTimesApi,
  moveClassApi,
  restoreClassApi,
} from "@/api/class-change.api"
import { classScheduleKey } from "@/hooks/cs.hooks"
import type { ClassChangeInput } from "@/types/class-change.types"

/** Always fresh: somebody else can take a room at any moment */
export function useFreeTimes(
  classScheduleId: string,
  date: string,
  newDate: string | null
) {
  return useQuery({
    queryKey: ["class-free-times", classScheduleId, date, newDate],
    queryFn: async () =>
      (await getFreeTimesApi(classScheduleId, date, newDate!)).data,
    enabled: newDate !== null,
    staleTime: 0,
    retry: false,
  })
}

/** `date` is the date of the weekly class */
export function useChangeClass(classScheduleId: string, date: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: ClassChangeInput) => {
      if (input.action === "cancel") {
        return (await cancelClassApi(classScheduleId, date, { note: input.note }))
          .data
      }
      if (input.action === "restore") {
        return (await restoreClassApi(classScheduleId, date)).data
      }
      const { newDate, startTime, classroomId, note } = input
      const payload = { newDate, startTime, classroomId, note }
      return (await moveClassApi(classScheduleId, date, payload)).data
    },
    retry: false,
    // Also after a refusal: then the page was out of date
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["teacher-classs-schedule"] }),
        queryClient.invalidateQueries({ queryKey: ["class-free-times"] }),
        // The attendance page of this class
        queryClient.invalidateQueries({
          queryKey: classScheduleKey(classScheduleId),
        }),
      ]),
  })
}

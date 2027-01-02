import apiClinet from "@/lib/apiCilent"
import type {
  IClassChangeResult,
  IFreeTimes,
  IMoveClassPayload,
} from "@/types/class-change.types"

// `date` is always the date of the weekly class, also when it was already moved
const urlOf = (classScheduleId: string, date: string) =>
  `/class-schedule/${classScheduleId}/dates/${date}`

/** Times on `newDate` when the teachers, the students and a room are free */
export function getFreeTimesApi(
  classScheduleId: string,
  date: string,
  newDate: string
) {
  return apiClinet<{ data: IFreeTimes }>(
    `${urlOf(classScheduleId, date)}/free-times`,
    { query: { newDate } }
  )
}

export function cancelClassApi(
  classScheduleId: string,
  date: string,
  payload: { note?: string }
) {
  return apiClinet<{ data: IClassChangeResult }>(
    `${urlOf(classScheduleId, date)}/cancel`,
    { method: "POST", body: payload }
  )
}

export function moveClassApi(
  classScheduleId: string,
  date: string,
  payload: IMoveClassPayload
) {
  return apiClinet<{ data: IClassChangeResult }>(
    `${urlOf(classScheduleId, date)}/move`,
    { method: "POST", body: payload }
  )
}

export function restoreClassApi(classScheduleId: string, date: string) {
  return apiClinet<{ data: IClassChangeResult }>(
    `${urlOf(classScheduleId, date)}/restore`,
    { method: "POST", body: {} }
  )
}

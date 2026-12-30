import apiClinet from "@/lib/apiCilent"
import {
  IBulkSchedulePayload,
  IClassScheduleQuery,
  ICreateMultipleSchedulesPayload,
  IScheduleDraft,
  IUpdateClassSchedulePayload,
} from "@/types/cs.types"

export function getAllClassSchedule(query?: IClassScheduleQuery) {
  return apiClinet("/class-schedule/all", { query })
}

export function createMultipleClassSchedulesApi(
  payload: ICreateMultipleSchedulesPayload
) {
  return apiClinet("/class-schedule/create-schedule/multiple", {
    method: "POST",
    credentials: "include",
    body: JSON.stringify(payload),
  })
}

/** Only calculates a schedule, nothing is saved */
export function draftClassScheduleApi(payload: {
  buildingId: string
  /** The primary floor first */
  floorNos: number[]
}): Promise<{ data: IScheduleDraft }> {
  return apiClinet("/class-schedule/draft", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export function createBulkClassSchedulesApi(payload: IBulkSchedulePayload) {
  return apiClinet("/class-schedule/create-schedule/bulk", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export function getClassScheduleById(classScheduleId: string) {
  return apiClinet(`/class-schedule/${classScheduleId}`, {
    credentials: "include",
  })
}

export function updateClassScheduleApi(
  classScheduleId: string,
  payload: IUpdateClassSchedulePayload
) {
  return apiClinet(`/class-schedule/update/${classScheduleId}`, {
    method: "PATCH",
    credentials: "include",
    body: JSON.stringify(payload),
  })
}

export function deleteClassScheduleApi(classScheduleId: string) {
  return apiClinet(`/class-schedule/delete/${classScheduleId}`, {
    method: "DELETE",
    credentials: "include",
  })
}

import apiClinet from "@/lib/apiCilent"
import {
  ICreateMultipleSchedulesPayload,
  IUpdateClassSchedulePayload,
} from "@/types/cs.types"

export function getAllClassSchedule() {
  return apiClinet("/class-schedule/all")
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

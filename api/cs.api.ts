import apiClinet from "@/lib/apiCilent"
import {
  IClassSchedule,
  ICreateMultipleSchedulesPayload,
  IUpdateClassSchedulePayload,
} from "@/types/cs.types"

export function getAllClassSchedule() {
  return apiClinet("/class-schedule/all")
}

export function createClassScheduleApi(payload: IClassSchedule) {
  console.log(JSON.stringify(payload))

  return apiClinet("/class-schedule/create-schedule", {
    method: "POST",
    body: JSON.stringify(payload),
  })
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

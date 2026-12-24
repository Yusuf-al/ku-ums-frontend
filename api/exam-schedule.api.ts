import type {
  IApiEnvelope,
  ICreateExamSchedule,
  IExamRoom,
  IExamRoutineItem,
  IExamSession,
  IOfferedCourseOption,
} from "@/types/exam-schedule.types"
import apiClinet from "@/lib/apiCilent"
// These two lookup routes are integration points, not routes supplied by the uploaded
// examSchedule backend module. Change them to the corresponding existing UMS endpoints.
export const EXAM_LOOKUP_ENDPOINTS = {
  offeredCourses: "/course/offer-courses/all",
  rooms: "/common/classroom/all",
} as const

const unwrap = <T>(response: T | IApiEnvelope<T>): T => {
  if (response && typeof response === "object" && "data" in response)
    return (response as IApiEnvelope<T>).data
  return response as T
}

export async function createExamScheduleApi(
  payload: ICreateExamSchedule
): Promise<IExamSession> {
  const response = await apiClinet("/exam", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  return unwrap<IExamSession>(
    response as IExamSession | IApiEnvelope<IExamSession>
  )
}

export async function publishExamScheduleApi(
  examSessionId: string
): Promise<IExamSession> {
  const response = await apiClinet(`/exam/${examSessionId}/publish`, {
    method: "PATCH",
    credentials: "include",
  })
  return unwrap<IExamSession>(
    response as IExamSession | IApiEnvelope<IExamSession>
  )
}

export async function getOfferedCourseOptionsApi(): Promise<
  IOfferedCourseOption[]
> {
  const response = await apiClinet(EXAM_LOOKUP_ENDPOINTS.offeredCourses, {
    method: "GET",
    credentials: "include",
  })
  return unwrap<IOfferedCourseOption[]>(
    response as IOfferedCourseOption[] | IApiEnvelope<IOfferedCourseOption[]>
  )
}

export async function getExamRoomsApi(): Promise<IExamRoom[]> {
  const response = await apiClinet(EXAM_LOOKUP_ENDPOINTS.rooms, {
    method: "GET",
    credentials: "include",
  })
  return unwrap<IExamRoom[]>(
    response as IExamRoom[] | IApiEnvelope<IExamRoom[]>
  )
}

export async function getMyExamRoutineApi(): Promise<IExamRoutineItem[]> {
  const response = await apiClinet("/exam/my-routine", {
    method: "GET",
    credentials: "include",
  })
  return unwrap<IExamRoutineItem[]>(
    response as IExamRoutineItem[] | IApiEnvelope<IExamRoutineItem[]>
  )
}

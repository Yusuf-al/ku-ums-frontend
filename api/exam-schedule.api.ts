import apiClinet from "@/lib/apiCilent"
import {
  ExamType,
  ICalendarDay,
  ICreateExamSchedule,
  IGenerateExamRoutine,
} from "@/types/exam-schedule.types"

export function getExamScheduleOptionsApi() {
  return apiClinet("/exam/options", { credentials: "include" })
}

export function getExamSessionsApi(examType: ExamType) {
  return apiClinet("/exam/sessions", {
    credentials: "include",
    query: { examType },
  })
}

export function createExamScheduleApi(payload: ICreateExamSchedule) {
  return apiClinet("/exam/sessions", {
    credentials: "include",
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export function generateExamRoutineApi(payload: IGenerateExamRoutine) {
  return apiClinet("/exam/generate", {
    credentials: "include",
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export function publishExamRoutineApi(examType: ExamType) {
  return apiClinet("/exam/publish", {
    credentials: "include",
    method: "POST",
    body: JSON.stringify({ examType }),
  })
}

export function discardExamDraftsApi(examType: ExamType) {
  return apiClinet("/exam/drafts", {
    credentials: "include",
    method: "DELETE",
    query: { examType },
  })
}

export function publishExamSessionApi(examSessionId: string) {
  return apiClinet(`/exam/sessions/${examSessionId}/publish`, {
    credentials: "include",
    method: "PATCH",
  })
}

export function unpublishExamSessionApi(examSessionId: string) {
  return apiClinet(`/exam/sessions/${examSessionId}/unpublish`, {
    credentials: "include",
    method: "PATCH",
  })
}

export function deleteExamSessionApi(examSessionId: string) {
  return apiClinet(`/exam/sessions/${examSessionId}`, {
    credentials: "include",
    method: "DELETE",
  })
}

export function getExamCalendarApi() {
  return apiClinet("/exam/calendar", { credentials: "include" })
}

export function saveExamCalendarApi(days: ICalendarDay[]) {
  return apiClinet("/exam/calendar", {
    credentials: "include",
    method: "PUT",
    body: JSON.stringify({ days }),
  })
}

export function deleteExamCalendarDayApi(date: string) {
  return apiClinet(`/exam/calendar/${date}`, {
    credentials: "include",
    method: "DELETE",
  })
}

export function getMyExamRoutineApi() {
  return apiClinet("/exam/my-routine", { credentials: "include" })
}

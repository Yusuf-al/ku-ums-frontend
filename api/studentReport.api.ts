import apiClinet from "@/lib/apiCilent"
import type {
  INotifyStudentPayload,
  IStudentReport,
  IStudentReportQuery,
} from "@/types/studentReport.types"
import type { IApiResponse } from "@/types/termResult.types"

const BASE = "/student-report"

/** Always the current term of the staff member's own discipline */
export function getStudentReportApi(query: IStudentReportQuery) {
  return apiClinet<IApiResponse<IStudentReport>>(BASE, {
    credentials: "include",
    query,
  })
}

export function notifyStudentApi(
  studentId: string,
  payload: INotifyStudentPayload
) {
  return apiClinet<IApiResponse<{ studentId: string }>>(
    `${BASE}/students/${studentId}/notify`,
    { method: "POST", credentials: "include", body: payload }
  )
}

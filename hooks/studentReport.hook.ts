import { getStudentReportApi, notifyStudentApi } from "@/api/studentReport.api"
import type {
  INotifyStudentPayload,
  IStudentReportQuery,
} from "@/types/studentReport.types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

export const STUDENT_REPORT_KEY = ["student-report"] as const

export function useStudentReport(query: IStudentReportQuery) {
  return useQuery({
    queryKey: [...STUDENT_REPORT_KEY, query],
    queryFn: async () => (await getStudentReportApi(query)).data,
    placeholderData: (previousData) => previousData,
    retry: false,
  })
}

export function useNotifyStudent() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      studentId,
      payload,
    }: {
      studentId: string
      payload: INotifyStudentPayload
    }) => notifyStudentApi(studentId, payload),
    // "Last notified" is part of the report
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: STUDENT_REPORT_KEY }),
  })
}

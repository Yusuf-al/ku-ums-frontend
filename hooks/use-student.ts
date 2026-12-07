import { studentDailyAttendanceApi } from "@/api/attendance.api"
import {
  createStudentApi,
  getAllStudentApi,
  getStudentAssessments,
  getStudentClassScheduleApi,
  getStudentRegisteredCourseApi,
  getStudentSelfProfileApi,
} from "@/api/student.api"
import { IStudentQuery } from "@/types/student.type"
import { useMutation, useQuery } from "@tanstack/react-query"

export function useStudents(query?: IStudentQuery | null) {
  return useQuery({
    queryKey: ["all-students", query],
    queryFn: () => getAllStudentApi(query),
    placeholderData: (previousData) => previousData,
  })
}

export function useCreateStudent() {
  return useMutation({
    mutationFn: createStudentApi,
  })
}

export function useStudentProfile() {
  return useQuery({
    queryKey: ["student-self-profile"],
    queryFn: getStudentSelfProfileApi,
    retry: false,
    refetchOnWindowFocus: false,
  })
}

export function useStudentRegisterCourses() {
  return useQuery({
    queryKey: ["student-registered-courses"],
    queryFn: getStudentRegisteredCourseApi,
    retry: false,
    refetchOnWindowFocus: false,
  })
}

export function useStudentDailyAttendance() {
  return useQuery({
    queryKey: ["student-daily-attendance"],
    queryFn: studentDailyAttendanceApi,
    retry: false,
    refetchOnWindowFocus: false,
  })
}

export function useStudentClassSchedule() {
  return useQuery({
    queryKey: ["student-classs-schedule"],
    queryFn: getStudentClassScheduleApi,
    retry: false,
    refetchOnWindowFocus: false,
  })
}

export function useStudentAssessments() {
  return useQuery({
    queryKey: ["student-assessments"],
    queryFn: getStudentAssessments,
    retry: false,
    refetchOnWindowFocus: false,
  })
}

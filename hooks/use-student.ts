import { notifyWelcomeEmail } from "@/lib/welcomeEmail"
import { studentDailyAttendanceApi } from "@/api/attendance.api"
import {
  createStudentApi,
  getAllStudentApi,
  getStudentAssessments,
  getStudentClassScheduleApi,
  getStudentProfileApi,
  getStudentRegisteredCourseApi,
  getStudentSelfProfileApi,
  updateStudentStatusApi,
} from "@/api/student.api"
import { IStudentQuery } from "@/types/student.type"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { PROFILE_KEYS } from "./profile.hook"

export function useStudents(query?: IStudentQuery | null, enabled = true) {
  return useQuery({
    enabled,
    queryKey: ["all-students", query],
    queryFn: () => getAllStudentApi(query),
    placeholderData: (previousData) => previousData,
  })
}

export function useCreateStudent() {
  return useMutation({
    mutationFn: createStudentApi,
    onSuccess: notifyWelcomeEmail,
  })
}

/** Block or unblock, for staff of the student's discipline */
export function useUpdateStudentStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateStudentStatusApi,
    // Also after an error: a colleague may have changed the status already
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["all-students"] }),
        queryClient.invalidateQueries({ queryKey: PROFILE_KEYS.student }),
      ]),
  })
}

/** Any student's profile. For teachers, staff and super admins. */
export function useStudentProfileById(studentId: string) {
  return useQuery({
    queryKey: ["student-profile", studentId],
    queryFn: () => getStudentProfileApi(studentId),
    enabled: !!studentId,
    retry: false,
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

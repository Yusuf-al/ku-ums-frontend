import { notifyWelcomeEmail } from "@/lib/welcomeEmail"
import {
  createTeacherApi,
  getAllTeacherApi,
  getTeacherAssignCourseDataApi,
  getTeacherAssignCoursesApi,
  getTeacherAssignedStudentsApi,
  getTeacherClassScheduleApi,
  getTeacherProfileApi,
  getTeacherSelfProfileApi,
} from "@/api/teacher.api"
import {
  ITeacherAssignedStudentsQuery,
  ITeacherQuery,
} from "@/types/teacher.types"
import { useMutation, useQuery } from "@tanstack/react-query"
import { assignedCourseKey } from "./courses.hook"
import { ApiResponse, AssignedCourseData } from "@/types/assesment.types"

export function useTeachers(query?: ITeacherQuery | null, enabled = true) {
  return useQuery({
    enabled,
    queryKey: ["all-teachers", query],
    queryFn: () => getAllTeacherApi(query),
    placeholderData: (previousData) => previousData,
  })
}

export function useTeacherAssignedStudents(
  query?: ITeacherAssignedStudentsQuery | null
) {
  return useQuery({
    queryKey: ["teacher-assigned-students", query],
    queryFn: () => getTeacherAssignedStudentsApi(query),
    placeholderData: (previousData) => previousData,
  })
}

export function useCreateTeacher() {
  return useMutation({
    mutationFn: createTeacherApi,
    onSuccess: notifyWelcomeEmail,
  })
}

export function useTeacherProfile() {
  return useQuery({
    queryKey: ["teacher-self-profile"],
    queryFn: getTeacherSelfProfileApi,
    retry: false,
    refetchOnWindowFocus: false,
  })
}

/** Any teacher's profile. For staff and super admins. */
export function useTeacherProfileById(teacherId: string) {
  return useQuery({
    queryKey: ["teacher-profile", teacherId],
    queryFn: () => getTeacherProfileApi(teacherId),
    enabled: !!teacherId,
    retry: false,
  })
}

export function useTeacherAssignCourses() {
  return useQuery({
    queryKey: ["teacher-assign-courses"],
    queryFn: getTeacherAssignCoursesApi,
    retry: false,
    refetchOnWindowFocus: false,
  })
}
export function useTeacherClassSchedule() {
  return useQuery({
    queryKey: ["teacher-classs-schedule"],
    queryFn: getTeacherClassScheduleApi,
    retry: false,
    refetchOnWindowFocus: false,
  })
}

export function useTeacherAssignCourseData(courseId: string) {
  return useQuery({
    queryKey: assignedCourseKey(courseId),
    queryFn: async () =>
      (await getTeacherAssignCourseDataApi(
        courseId
      )) as ApiResponse<AssignedCourseData>,
    enabled: Boolean(courseId),
    retry: false,
    refetchOnWindowFocus: false,
  })
}

// export function useStudentProfile() {
//   return useQuery({
//     queryKey: ["student-self-profile"],
//     queryFn: getStudentSelfProfileApi,
//     retry: false,
//     refetchOnWindowFocus: false,
//   })
// }

// export function useStudentRegisterCourses() {
//   return useQuery({
//     queryKey: ["student-registered-courses"],
//     queryFn: getStudentRegisteredCourseApi,
//     retry: false,
//     refetchOnWindowFocus: false,
//   })
// }

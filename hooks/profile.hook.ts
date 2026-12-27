import {
  applyChangeRequestApi,
  approveChangeRequestApi,
  cancelChangeRequestApi,
  createChangeRequestApi,
  getAllStaffApi,
  getDisciplineChangeRequestsApi,
  getMyChangeRequestsApi,
  getMyProfileApi,
  getStaffFullProfileApi,
  getStudentFullProfileApi,
  getTeacherFullProfileApi,
  rejectChangeRequestApi,
  updateStaffProfileApi,
} from "@/api/profile.api"
import {
  IApplyChangeRequest,
  IChangeRequestQuery,
  IStaffListQuery,
  ProfileValues,
} from "@/types/profile.types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

/** Everything starts with "profile", so one invalidation covers all of it */
export const PROFILE_KEYS = {
  all: ["profile"] as const,
  me: ["profile", "me"] as const,
  student: ["profile", "student"] as const,
  teacher: ["profile", "teacher"] as const,
  staff: ["profile", "staff"] as const,
  staffList: ["profile", "staff-list"] as const,
  myRequests: ["profile", "my-requests"] as const,
  disciplineRequests: ["profile", "discipline-requests"] as const,
}

/** Older queries that show the same names, emails and phone numbers */
const RELATED_KEYS = [
  ["auth-user"],
  ["all-students"],
  ["all-teachers"],
  ["student-self-profile"],
  ["teacher-self-profile"],
]

export function useMyProfile<T>() {
  return useQuery({
    queryKey: PROFILE_KEYS.me,
    queryFn: async () => (await getMyProfileApi<T>()).data,
    retry: false,
    refetchOnWindowFocus: false,
  })
}

export function useStudentFullProfile(studentId: string) {
  return useQuery({
    queryKey: [...PROFILE_KEYS.student, studentId],
    queryFn: async () => (await getStudentFullProfileApi(studentId)).data,
    enabled: !!studentId,
    retry: false,
  })
}

export function useTeacherFullProfile(teacherId: string) {
  return useQuery({
    queryKey: [...PROFILE_KEYS.teacher, teacherId],
    queryFn: async () => (await getTeacherFullProfileApi(teacherId)).data,
    enabled: !!teacherId,
    retry: false,
  })
}

export function useStaffFullProfile(staffId: string) {
  return useQuery({
    queryKey: [...PROFILE_KEYS.staff, staffId],
    queryFn: async () => (await getStaffFullProfileApi(staffId)).data,
    enabled: !!staffId,
    retry: false,
  })
}

export function useAllStaff(query: IStaffListQuery) {
  return useQuery({
    queryKey: [...PROFILE_KEYS.staffList, query],
    queryFn: async () => (await getAllStaffApi(query)).data,
    placeholderData: (previousData) => previousData,
    retry: false,
  })
}

export function useMyChangeRequests() {
  return useQuery({
    queryKey: PROFILE_KEYS.myRequests,
    queryFn: async () => (await getMyChangeRequestsApi()).data,
    retry: false,
  })
}

export function useDisciplineChangeRequests(query: IChangeRequestQuery) {
  return useQuery({
    queryKey: [...PROFILE_KEYS.disciplineRequests, query],
    queryFn: async () => (await getDisciplineChangeRequestsApi(query)).data,
    placeholderData: (previousData) => previousData,
    retry: false,
  })
}

/** Refetches after a failure too: it usually means someone else was faster */
function useProfileInvalidation() {
  const queryClient = useQueryClient()

  return () =>
    Promise.all(
      [PROFILE_KEYS.all, ...RELATED_KEYS].map((queryKey) =>
        queryClient.invalidateQueries({ queryKey })
      )
    )
}

export function useCreateChangeRequest() {
  const invalidate = useProfileInvalidation()

  return useMutation({
    mutationFn: createChangeRequestApi,
    onSettled: invalidate,
  })
}

export function useCancelChangeRequest() {
  const invalidate = useProfileInvalidation()

  return useMutation({
    mutationFn: cancelChangeRequestApi,
    onSettled: invalidate,
  })
}

export function useApproveChangeRequest() {
  const invalidate = useProfileInvalidation()

  return useMutation({
    mutationFn: approveChangeRequestApi,
    onSettled: invalidate,
  })
}

export function useRejectChangeRequest() {
  const invalidate = useProfileInvalidation()

  return useMutation({
    mutationFn: ({
      requestId,
      remarks,
    }: {
      requestId: string
      remarks: string
    }) => rejectChangeRequestApi(requestId, remarks),
    onSettled: invalidate,
  })
}

export function useApplyChangeRequest(
  kind: "student" | "teacher",
  profileId: string
) {
  const invalidate = useProfileInvalidation()

  return useMutation({
    mutationFn: (payload: IApplyChangeRequest) =>
      applyChangeRequestApi(kind, profileId, payload),
    onSettled: invalidate,
  })
}

export function useUpdateStaffProfile(staffId: string) {
  const invalidate = useProfileInvalidation()

  return useMutation({
    mutationFn: (changes: ProfileValues) =>
      updateStaffProfileApi(staffId, changes),
    onSettled: invalidate,
  })
}

import apiClinet from "@/lib/apiCilent"
import {
  IApplyChangeRequest,
  IChangeRequest,
  IChangeRequestQuery,
  ICreateChangeRequest,
  IDisciplineChangeRequests,
  IStaffFullProfile,
  IStaffList,
  IStaffListQuery,
  IStudentFullProfile,
  ITeacherFullProfile,
  ProfileValues,
} from "@/types/profile.types"
import { IApiResponse } from "@/types/termResult.types"

const BASE = "/profile"

/** The response depends on the role of the logged-in user */
export function getMyProfileApi<T>() {
  return apiClinet<IApiResponse<T>>(`${BASE}/me`, {
    credentials: "include",
  })
}

export function getStudentFullProfileApi(studentId: string) {
  return apiClinet<IApiResponse<IStudentFullProfile>>(
    `${BASE}/students/${studentId}`,
    { credentials: "include" }
  )
}

export function getTeacherFullProfileApi(teacherId: string) {
  return apiClinet<IApiResponse<ITeacherFullProfile>>(
    `${BASE}/teachers/${teacherId}`,
    { credentials: "include" }
  )
}

export function getStaffFullProfileApi(staffId: string) {
  return apiClinet<IApiResponse<IStaffFullProfile>>(
    `${BASE}/staff/${staffId}`,
    { credentials: "include" }
  )
}

export function getAllStaffApi(query: IStaffListQuery) {
  return apiClinet<IApiResponse<IStaffList>>(`${BASE}/staff`, {
    credentials: "include",
    query,
  })
}

export function updateStaffProfileApi(staffId: string, changes: ProfileValues) {
  return apiClinet<IApiResponse<IStaffFullProfile>>(
    `${BASE}/staff/${staffId}`,
    { method: "PATCH", credentials: "include", body: { changes } }
  )
}

/** Discipline staff only, once per approved change request */
export function applyChangeRequestApi(
  kind: "student" | "teacher",
  profileId: string,
  payload: IApplyChangeRequest
) {
  return apiClinet(`${BASE}/${kind}s/${profileId}`, {
    method: "PATCH",
    credentials: "include",
    body: payload,
  })
}

export function createChangeRequestApi(payload: ICreateChangeRequest) {
  return apiClinet(`${BASE}/change-requests`, {
    method: "POST",
    credentials: "include",
    body: payload,
  })
}

export function getMyChangeRequestsApi() {
  return apiClinet<IApiResponse<IChangeRequest[]>>(
    `${BASE}/change-requests/my`,
    { credentials: "include" }
  )
}

export function cancelChangeRequestApi(requestId: string) {
  return apiClinet(`${BASE}/change-requests/${requestId}/cancel`, {
    method: "PATCH",
    credentials: "include",
  })
}

export function getDisciplineChangeRequestsApi(query: IChangeRequestQuery) {
  return apiClinet<IApiResponse<IDisciplineChangeRequests>>(
    `${BASE}/change-requests`,
    { credentials: "include", query }
  )
}

export function approveChangeRequestApi(requestId: string) {
  return apiClinet(`${BASE}/change-requests/${requestId}/approve`, {
    method: "PATCH",
    credentials: "include",
    body: {},
  })
}

export function rejectChangeRequestApi(requestId: string, remarks: string) {
  return apiClinet(`${BASE}/change-requests/${requestId}/reject`, {
    method: "PATCH",
    credentials: "include",
    body: { remarks },
  })
}

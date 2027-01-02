import apiClinet from "@/lib/apiCilent"
import type {
  AnnouncementStatus,
  IAnnouncementDetails,
  IAnnouncementList,
  IAnnouncementOptions,
  IAnnouncementQuery,
  IAnnouncementTarget,
  IApprovalRoute,
  IDecideAnnouncement,
  ISaveAnnouncement,
  IUploadedAttachment,
} from "@/types/announcement.types"
import type { IApiResponse } from "@/types/termResult.types"

const BASE = "/announcement"

type ChangeResponse = IApiResponse<{ id: string; status: AnnouncementStatus }>

/** Published announcements for the logged-in user */
export function getAnnouncementFeedApi(query: IAnnouncementQuery) {
  return apiClinet<IApiResponse<IAnnouncementList>>(`${BASE}/feed`, {
    credentials: "include",
    query,
  })
}

export function getMyAnnouncementsApi(query: IAnnouncementQuery) {
  return apiClinet<IApiResponse<IAnnouncementList>>(`${BASE}/my`, {
    credentials: "include",
    query,
  })
}

/** status "DECIDED" = the history; otherwise what waits for the user */
export function getAnnouncementApprovalsApi(query: IAnnouncementQuery) {
  return apiClinet<IApiResponse<IAnnouncementList>>(`${BASE}/approvals`, {
    credentials: "include",
    query,
  })
}

export function getAnnouncementApi(id: string) {
  return apiClinet<IApiResponse<IAnnouncementDetails>>(`${BASE}/${id}`, {
    credentials: "include",
  })
}

export function getAnnouncementOptionsApi() {
  return apiClinet<IApiResponse<IAnnouncementOptions>>(`${BASE}/options`, {
    credentials: "include",
  })
}

export function getApprovalRouteApi(target: IAnnouncementTarget) {
  return apiClinet<IApiResponse<IApprovalRoute>>(`${BASE}/approval-route`, {
    credentials: "include",
    query: { ...target },
  })
}

export function createAnnouncementApi(payload: ISaveAnnouncement) {
  return apiClinet<ChangeResponse>(BASE, {
    method: "POST",
    credentials: "include",
    body: payload,
  })
}

/** The author's own rejected announcement only */
export function resubmitAnnouncementApi(
  id: string,
  payload: ISaveAnnouncement
) {
  return apiClinet<ChangeResponse>(`${BASE}/${id}`, {
    method: "PATCH",
    credentials: "include",
    body: payload,
  })
}

export function approveAnnouncementApi({ id, ...body }: IDecideAnnouncement) {
  return apiClinet<ChangeResponse>(`${BASE}/${id}/approve`, {
    method: "PATCH",
    credentials: "include",
    body,
  })
}

export function rejectAnnouncementApi({ id, ...body }: IDecideAnnouncement) {
  return apiClinet<ChangeResponse>(`${BASE}/${id}/reject`, {
    method: "PATCH",
    credentials: "include",
    body,
  })
}

export function withdrawAnnouncementApi(id: string) {
  return apiClinet<ChangeResponse>(`${BASE}/${id}/withdraw`, {
    method: "PATCH",
    credentials: "include",
  })
}

/** For good, unlike a withdrawal */
export function deleteAnnouncementApi(id: string) {
  return apiClinet<IApiResponse<{ id: string }>>(`${BASE}/${id}`, {
    method: "DELETE",
    credentials: "include",
  })
}

export function uploadAnnouncementFileApi(file: File) {
  const body = new FormData()
  body.append("file", file)

  return apiClinet<IApiResponse<IUploadedAttachment>>(`${BASE}/attachments`, {
    method: "POST",
    credentials: "include",
    body,
  })
}

export function downloadAnnouncementFileApi(attachmentId: string) {
  return apiClinet<Blob>(`${BASE}/attachments/${attachmentId}/download`, {
    credentials: "include",
    // apiClinet is typed for JSON; ofetch itself handles every response type
    responseType: "blob" as "json",
  })
}

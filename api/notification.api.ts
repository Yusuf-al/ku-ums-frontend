import apiClinet from "@/lib/apiCilent"
import type { INotificationList } from "@/types/notification.types"
import type { IApiResponse } from "@/types/termResult.types"

const BASE = "/notification"

/** The backend only ever returns the logged-in user's own notifications */
export function getNotificationsApi(query: { page: number; limit: number }) {
  return apiClinet<IApiResponse<INotificationList>>(BASE, {
    credentials: "include",
    query,
  })
}

export function getUnreadNotificationCountApi() {
  return apiClinet<IApiResponse<{ unreadCount: number }>>(
    `${BASE}/unread-count`,
    { credentials: "include" }
  )
}

export function markNotificationReadApi(id: string) {
  return apiClinet<IApiResponse<{ id: string; isRead: boolean }>>(
    `${BASE}/${id}/read`,
    { method: "PATCH", credentials: "include" }
  )
}

export function markAllNotificationsReadApi() {
  return apiClinet<IApiResponse<{ updatedCount: number }>>(`${BASE}/read-all`, {
    method: "PATCH",
    credentials: "include",
  })
}

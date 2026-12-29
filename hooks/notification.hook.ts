"use client"

import { useEffect } from "react"
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import {
  getNotificationsApi,
  getUnreadNotificationCountApi,
  markAllNotificationsReadApi,
  markNotificationReadApi,
} from "@/api/notification.api"
import { getChatSocket } from "@/lib/chat.socket"

/** Both start with "notifications", so one invalidation covers them */
export const NOTIFICATION_KEYS = {
  all: ["notifications"] as const,
  unread: ["notifications", "unread"] as const,
  list: ["notifications", "list"] as const,
}

const PAGE_SIZE = 15

/** For the badge. Also keeps an open list up to date when something arrives. */
export function useUnreadNotificationCount() {
  const queryClient = useQueryClient()

  useEffect(() => {
    // The same connection as the course chats
    const socket = getChatSocket()
    const refresh = () => {
      void queryClient.invalidateQueries({ queryKey: NOTIFICATION_KEYS.all })
    }

    socket.on("connect", refresh)
    socket.on("notification:changed", refresh)

    return () => {
      socket.off("connect", refresh)
      socket.off("notification:changed", refresh)
    }
  }, [queryClient])

  return useQuery({
    queryKey: NOTIFICATION_KEYS.unread,
    queryFn: async () =>
      (await getUnreadNotificationCountApi()).data.unreadCount,
    // For when a socket event cannot reach this browser
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  })
}

/** Mounted together with the open dropdown, so nothing loads before that */
export function useNotifications() {
  return useInfiniteQuery({
    queryKey: NOTIFICATION_KEYS.list,
    queryFn: async ({ pageParam }) =>
      (await getNotificationsApi({ page: pageParam, limit: PAGE_SIZE })).data,
    initialPageParam: 1,
    getNextPageParam: ({ meta }) =>
      meta.page * meta.limit < meta.total ? meta.page + 1 : undefined,
    staleTime: 0,
    // Opening it again starts at the newest page
    gcTime: 0,
    retry: false,
  })
}

function useNotificationInvalidation() {
  const queryClient = useQueryClient()

  return () =>
    queryClient.invalidateQueries({ queryKey: NOTIFICATION_KEYS.all })
}

export function useMarkNotificationRead() {
  const invalidate = useNotificationInvalidation()

  return useMutation({
    mutationFn: markNotificationReadApi,
    onSettled: invalidate,
  })
}

export function useMarkAllNotificationsRead() {
  const invalidate = useNotificationInvalidation()

  return useMutation({
    mutationFn: markAllNotificationsReadApi,
    onSettled: invalidate,
  })
}

"use client"

import { useEffect, useMemo } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"

import { chatApi } from "@/api/chat.api"
import { getChatSocket } from "@/lib/chat.socket"

const UNREAD_KEY = ["chat", "unread"]

/** Unread counts keyed by offered course id, plus the total. */
export function useUnreadCounts() {
  const qc = useQueryClient()

  const { data } = useQuery({
    queryKey: UNREAD_KEY,
    queryFn: chatApi.getUnreadCounts,
    // Fallback for when a socket event cannot reach this browser
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  })

  useEffect(() => {
    const socket = getChatSocket()
    const refresh = () => {
      qc.invalidateQueries({ queryKey: UNREAD_KEY })
    }

    socket.on("connect", refresh)
    socket.on("chat:unread", refresh)

    return () => {
      socket.off("connect", refresh)
      socket.off("chat:unread", refresh)
    }
  }, [qc])

  return useMemo(() => {
    const byCourse: Record<string, number> = {}
    let total = 0

    for (const row of data ?? []) {
      byCourse[row.offeredCourseId] =
        (byCourse[row.offeredCourseId] ?? 0) + row.unreadCount
      total += row.unreadCount
    }

    return { byCourse, total }
  }, [data])
}

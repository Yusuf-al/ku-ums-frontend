// "use client"

// import { useCallback, useEffect, useMemo, useRef, useState } from "react"
// import {
//   useInfiniteQuery,
//   useMutation,
//   useQuery,
//   useQueryClient,
//   type InfiniteData,
// } from "@tanstack/react-query"

// import type {
//   ChatMember,
//   ChatMessage,
//   ChatMessagePolicy,
//   ChatReadReceipt,
//   MessagesPage,
// } from "@/types/chat.types"
// import { chatApi, createCourseChatGroupApi } from "@/api/chat.api"
// import { emitWithAck, getChatSocket } from "@/lib/chat.socket"

// export function useCreateChatGroup() {
//   const queryClient = useQueryClient()
//   return useMutation({
//     mutationFn: createCourseChatGroupApi,
//     onSuccess: () => {
//       queryClient.invalidateQueries({
//         queryKey: ["create-chat-group"],
//       })
//     },
//     retry: false,
//   })
// }

// type Receipt = Required<ChatReadReceipt>
// type MessagesCache = InfiniteData<MessagesPage, string | undefined>

// /** Guards the cache against malformed payloads (for example a raw ack envelope). */
// function isChatMessage(value: unknown): value is ChatMessage {
//   if (!value || typeof value !== "object") return false
//   const candidate = value as Partial<ChatMessage>
//   return (
//     typeof candidate.id === "string" &&
//     typeof candidate.chatGroupId === "string" &&
//     typeof candidate.createdAt === "string"
//   )
// }

// /* ----------------------------- simple queries ----------------------------- */

// export function useChatGroupByCourse(courseId: string) {
//   return useQuery({
//     queryKey: ["chat", "group", courseId],
//     queryFn: () => chatApi.getGroupByCourse(courseId),
//     enabled: Boolean(courseId),
//     // The policy and the member's own permission can change while the room is open.
//     refetchInterval: 30_000,
//     refetchOnWindowFocus: true,
//     retry: false,
//   })
// }

// export function useChatMembers(groupId: string) {
//   return useQuery({
//     queryKey: ["chat", "members", groupId],
//     queryFn: () => chatApi.getMembers(groupId),
//     enabled: Boolean(groupId),
//     staleTime: 60_000,
//   })
// }

// /* ------------------------------- mutations -------------------------------- */

// function useGroupMutationInvalidation(groupId: string) {
//   const qc = useQueryClient()
//   return () => {
//     qc.invalidateQueries({ queryKey: ["chat", "group"] })
//     qc.invalidateQueries({ queryKey: ["chat", "members", groupId] })
//   }
// }

// export function useUpdateGroupPolicy(groupId: string) {
//   const invalidate = useGroupMutationInvalidation(groupId)
//   return useMutation({
//     mutationFn: (policy: ChatMessagePolicy) =>
//       chatApi.updatePolicy(groupId, policy),
//     onSuccess: invalidate,
//   })
// }

// export function useUpdateMemberPermission(groupId: string) {
//   const invalidate = useGroupMutationInvalidation(groupId)
//   return useMutation({
//     mutationFn: (v: { memberId: string; canSendMessage: boolean }) =>
//       chatApi.updateMemberPermission(groupId, v.memberId, v.canSendMessage),
//     onSuccess: invalidate,
//   })
// }

// export function useAssignModerator(groupId: string) {
//   const invalidate = useGroupMutationInvalidation(groupId)
//   return useMutation({
//     mutationFn: (memberId: string) =>
//       chatApi.assignModerator(groupId, memberId),
//     onSuccess: invalidate,
//   })
// }

// /* -------------------------------- the room -------------------------------- */

// const PAGE_SIZE = 30
// const TYPING_TTL_MS = 5_000

// export function useChatRoom(groupId: string) {
//   const qc = useQueryClient()

//   const key = useMemo(() => ["chat", "messages", groupId] as const, [groupId])

//   const [connected, setConnected] = useState(false)
//   const [typing, setTyping] = useState<Record<string, number>>({})

//   const query = useInfiniteQuery({
//     queryKey: key,
//     initialPageParam: undefined as string | undefined,
//     queryFn: ({ pageParam }) =>
//       chatApi.getMessages(groupId, {
//         cursor: pageParam,
//         limit: PAGE_SIZE,
//       }),
//     getNextPageParam: (last) =>
//       last.hasMore ? (last.nextCursor ?? undefined) : undefined,
//     enabled: Boolean(groupId),
//     refetchOnWindowFocus: false,
//   })

//   // pages[0] is newest; display oldest -> newest.
//   const messages = useMemo(
//     () =>
//       [...(query.data?.pages ?? [])].reverse().flatMap((page) => page.messages),
//     [query.data]
//   )

//   const patchAll = useCallback(
//     (fn: (list: ChatMessage[]) => ChatMessage[]) => {
//       qc.setQueryData<MessagesCache>(key, (old) =>
//         old
//           ? {
//               ...old,
//               pages: old.pages.map((page) => ({
//                 ...page,
//                 messages: fn(page.messages),
//               })),
//             }
//           : old
//       )
//     },
//     [qc, key]
//   )

//   const upsertMessage = useCallback(
//     (message: ChatMessage) => {
//       // Ignore anything that is not a real message.
//       if (!isChatMessage(message)) return

//       qc.setQueryData<MessagesCache>(key, (old) => {
//         if (!old) return old

//         const exists = old.pages.some((page) =>
//           page.messages.some((item) => item.id === message.id)
//         )

//         if (exists) {
//           return {
//             ...old,
//             pages: old.pages.map((page) => ({
//               ...page,
//               messages: page.messages.map((item) =>
//                 item.id === message.id ? message : item
//               ),
//             })),
//           }
//         }

//         const [first, ...rest] = old.pages

//         return first
//           ? {
//               ...old,
//               pages: [
//                 {
//                   ...first,
//                   messages: [...first.messages, message],
//                 },
//                 ...rest,
//               ],
//             }
//           : old
//       })
//     },
//     [qc, key]
//   )

//   const applyReceipts = useCallback(
//     (receipts: Receipt[]) => {
//       if (!Array.isArray(receipts) || !receipts.length) return

//       const byMessage = new Map<string, Receipt[]>()

//       receipts.forEach((receipt) => {
//         byMessage.set(receipt.messageId, [
//           ...(byMessage.get(receipt.messageId) ?? []),
//           receipt,
//         ])
//       })

//       patchAll((list) =>
//         list.map((message) => {
//           const incoming = byMessage.get(message.id)
//           if (!incoming) return message

//           const existing = message.readReceipts ?? []
//           const known = new Set(existing.map((receipt) => receipt.memberId))

//           const fresh = incoming.filter(
//             (receipt) => !known.has(receipt.memberId)
//           )

//           return fresh.length
//             ? {
//                 ...message,
//                 readReceipts: [...existing, ...fresh],
//               }
//             : message
//         })
//       )
//     },
//     [patchAll]
//   )

//   // Socket event listeners and room subscription.
//   useEffect(() => {
//     if (!groupId) return

//     const socket = getChatSocket()

//     const joinRoom = () => {
//       setConnected(false)

//       socket.emit(
//         "chat:join",
//         { groupId },
//         (ack?: { success: boolean; message?: string }) => {
//           setConnected(Boolean(ack?.success))

//           if (!ack?.success) {
//             console.error("Chat room join failed:", ack?.message)
//           }
//         }
//       )
//     }

//     const onConnect = () => {
//       joinRoom()

//       // Get messages that may have arrived while disconnected.
//       qc.invalidateQueries({ queryKey: key })
//     }

//     const onDisconnect = () => {
//       setConnected(false)
//     }

//     const onConnectError = (error: Error) => {
//       console.error("Socket connection error:", error.message)
//       setConnected(false)
//     }

//     const onNew = (message: ChatMessage) => {
//       if (message?.chatGroupId === groupId) {
//         upsertMessage(message)
//       }
//     }

//     const onUpdated = (message: ChatMessage) => {
//       if (message?.chatGroupId === groupId) {
//         upsertMessage(message)
//       }
//     }

//     const onDeleted = (payload: { id: string; chatGroupId: string }) => {
//       if (payload?.chatGroupId === groupId) {
//         patchAll((list) => list.filter((message) => message.id !== payload.id))
//       }
//     }

//     const onReadUpdated = (payload: { receipts: Receipt[] }) => {
//       applyReceipts(payload?.receipts ?? [])
//     }

//     const onTypingStart = (payload: { userId: string; groupId: string }) => {
//       if (payload.groupId !== groupId) return

//       setTyping((current) => ({
//         ...current,
//         [payload.userId]: Date.now() + TYPING_TTL_MS,
//       }))
//     }

//     const onTypingStop = (payload: { userId: string; groupId: string }) => {
//       if (payload.groupId !== groupId) return

//       setTyping((current) => {
//         const { [payload.userId]: removed, ...rest } = current
//         void removed
//         return rest
//       })
//     }

//     const onGroupUpdated = () => {
//       qc.invalidateQueries({ queryKey: ["chat", "group"] })
//     }

//     socket.on("connect", onConnect)
//     socket.on("disconnect", onDisconnect)
//     socket.on("connect_error", onConnectError)

//     socket.on("message:new", onNew)
//     socket.on("message:updated", onUpdated)
//     socket.on("message:deleted", onDeleted)
//     socket.on("message:read:updated", onReadUpdated)

//     socket.on("typing:start", onTypingStart)
//     socket.on("typing:stop", onTypingStop)
//     socket.on("group:updated", onGroupUpdated)

//     // The socket may already be connected before this effect runs.
//     if (socket.connected) {
//       joinRoom()
//     }

//     return () => {
//       socket.emit("chat:leave", { groupId })

//       socket.off("connect", onConnect)
//       socket.off("disconnect", onDisconnect)
//       socket.off("connect_error", onConnectError)

//       socket.off("message:new", onNew)
//       socket.off("message:updated", onUpdated)
//       socket.off("message:deleted", onDeleted)
//       socket.off("message:read:updated", onReadUpdated)

//       socket.off("typing:start", onTypingStart)
//       socket.off("typing:stop", onTypingStop)
//       socket.off("group:updated", onGroupUpdated)
//     }
//   }, [groupId, key, qc, upsertMessage, patchAll, applyReceipts])

//   // Expire typing indicators if typing:stop is missed.
//   useEffect(() => {
//     if (!Object.keys(typing).length) return

//     const timer = setInterval(() => {
//       const now = Date.now()

//       setTyping((current) =>
//         Object.fromEntries(
//           Object.entries(current).filter(([, expiry]) => expiry > now)
//         )
//       )
//     }, 1500)

//     return () => clearInterval(timer)
//   }, [typing])

//   // Send message.
//   const send = useCallback(
//     async (input: { content: string; replyToMessageId?: string | null }) => {
//       const body = {
//         content: input.content,
//         type: "TEXT" as const,
//         replyToMessageId: input.replyToMessageId ?? null,
//       }

//       const socket = getChatSocket()

//       const saved = socket.connected
//         ? await emitWithAck<ChatMessage>(socket, "message:send", {
//             groupId,
//             ...body,
//           })
//         : await chatApi.createMessage(groupId, body)

//       upsertMessage(saved)
//       return saved
//     },
//     [groupId, upsertMessage]
//   )

//   // Edit message.
//   const edit = useCallback(
//     async (messageId: string, content: string) => {
//       const socket = getChatSocket()

//       const saved = socket.connected
//         ? await emitWithAck<ChatMessage>(socket, "message:edit", {
//             messageId,
//             content,
//           })
//         : await chatApi.editMessage(messageId, content)

//       upsertMessage(saved)
//       return saved
//     },
//     [upsertMessage]
//   )

//   // Mark messages as read.
//   const markRead = useCallback(
//     async (messageIds: string[]) => {
//       for (let i = 0; i < messageIds.length; i += 100) {
//         const chunk = messageIds.slice(i, i + 100)

//         try {
//           const socket = getChatSocket()

//           const receipts = socket.connected
//             ? await emitWithAck<Receipt[]>(socket, "message:read", {
//                 groupId,
//                 messageIds: chunk,
//               })
//             : await chatApi.markRead(groupId, chunk)

//           applyReceipts(receipts)
//         } catch (error) {
//           console.error("Could not mark messages as read:", error)
//         }
//       }
//     },
//     [groupId, applyReceipts]
//   )

//   const typingRef = useRef({ lastSent: 0 })

//   const notifyTyping = useCallback(
//     (isTyping: boolean) => {
//       const socket = getChatSocket()

//       if (!socket.connected) return

//       const now = Date.now()

//       if (isTyping) {
//         if (now - typingRef.current.lastSent < 2000) return

//         typingRef.current.lastSent = now
//         socket.emit("typing:start", { groupId })
//       } else {
//         typingRef.current.lastSent = 0
//         socket.emit("typing:stop", { groupId })
//       }
//     },
//     [groupId]
//   )

//   return {
//     messages,
//     isLoading: query.isPending,
//     isError: query.isError,
//     error: query.error,
//     hasOlder: Boolean(query.hasNextPage),
//     isFetchingOlder: query.isFetchingNextPage,
//     fetchOlder: query.fetchNextPage,
//     connected,
//     typingUserIds: Object.keys(typing),
//     send,
//     edit,
//     markRead,
//     notifyTyping,
//     refetch: query.refetch,
//   }
// }

// export type { ChatMember }
"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query"

import type {
  ChatAttachment,
  ChatFileKind,
  ChatMember,
  ChatMessage,
  ChatMessagePolicy,
  ChatReadReceipt,
  MessagesPage,
} from "@/types/chat.types"
import { chatApi, createCourseChatGroupApi } from "@/api/chat.api"
import { emitWithAck, getChatSocket } from "@/lib/chat.socket"
import { assignedCourseKey } from "./courses.hook"

export function useCreateChatGroup() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createCourseChatGroupApi,
    onSuccess: (_data, { offeredCourseId }) =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: assignedCourseKey(offeredCourseId),
        }),
        queryClient.invalidateQueries({ queryKey: ["teacher-assign-courses"] }),
        queryClient.invalidateQueries({
          queryKey: ["chat", "group", offeredCourseId],
        }),
      ]),
    retry: false,
  })
}

type Receipt = Required<ChatReadReceipt>
type MessagesCache = InfiniteData<MessagesPage, string | undefined>

/** Guards the cache against malformed payloads (for example a raw ack envelope). */
function isChatMessage(value: unknown): value is ChatMessage {
  if (!value || typeof value !== "object") return false
  const candidate = value as Partial<ChatMessage>
  return (
    typeof candidate.id === "string" &&
    typeof candidate.chatGroupId === "string" &&
    typeof candidate.createdAt === "string"
  )
}

/* ----------------------------- simple queries ----------------------------- */

export function useChatGroupByCourse(courseId: string) {
  return useQuery({
    queryKey: ["chat", "group", courseId],
    queryFn: () => chatApi.getGroupByCourse(courseId),
    enabled: Boolean(courseId),
    // The policy and the member's own permission can change while the room is open.
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
    retry: false,
  })
}

export function useChatMembers(groupId: string) {
  return useQuery({
    queryKey: ["chat", "members", groupId],
    queryFn: () => chatApi.getMembers(groupId),
    enabled: Boolean(groupId),
    staleTime: 60_000,
  })
}

/** Photos and videos, or documents. Looked up again each time the panel opens. */
export function useChatFiles(groupId: string, kind: ChatFileKind) {
  return useInfiniteQuery({
    queryKey: ["chat", "files", groupId, kind],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      chatApi.getFiles(groupId, { kind, cursor: pageParam }),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    staleTime: 0,
  })
}

/* ------------------------------- mutations -------------------------------- */

function useGroupMutationInvalidation(groupId: string) {
  const qc = useQueryClient()
  return () => {
    qc.invalidateQueries({ queryKey: ["chat", "group"] })
    qc.invalidateQueries({ queryKey: ["chat", "members", groupId] })
  }
}

export function useUpdateGroupPolicy(groupId: string) {
  const invalidate = useGroupMutationInvalidation(groupId)
  return useMutation({
    mutationFn: (policy: ChatMessagePolicy) =>
      chatApi.updatePolicy(groupId, policy),
    onSuccess: invalidate,
  })
}

export function useUpdateMemberPermission(groupId: string) {
  const invalidate = useGroupMutationInvalidation(groupId)
  return useMutation({
    mutationFn: (v: { memberId: string; canSendMessage: boolean }) =>
      chatApi.updateMemberPermission(groupId, v.memberId, v.canSendMessage),
    onSuccess: invalidate,
  })
}

export function useAssignModerator(groupId: string) {
  const invalidate = useGroupMutationInvalidation(groupId)
  return useMutation({
    mutationFn: (memberId: string) =>
      chatApi.assignModerator(groupId, memberId),
    onSuccess: invalidate,
  })
}

/* -------------------------------- the room -------------------------------- */

const PAGE_SIZE = 30
const TYPING_TTL_MS = 5_000

export function useChatRoom(groupId: string) {
  const qc = useQueryClient()

  const key = useMemo(() => ["chat", "messages", groupId] as const, [groupId])

  const [connected, setConnected] = useState(false)
  const [typing, setTyping] = useState<Record<string, number>>({})

  const query = useInfiniteQuery({
    queryKey: key,
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      chatApi.getMessages(groupId, {
        cursor: pageParam,
        limit: PAGE_SIZE,
      }),
    getNextPageParam: (last) =>
      last.hasMore ? (last.nextCursor ?? undefined) : undefined,
    enabled: Boolean(groupId),
    refetchOnWindowFocus: false,
  })

  // pages[0] is newest; display oldest -> newest.
  const messages = useMemo(
    () =>
      [...(query.data?.pages ?? [])].reverse().flatMap((page) => page.messages),
    [query.data]
  )

  const patchAll = useCallback(
    (fn: (list: ChatMessage[]) => ChatMessage[]) => {
      qc.setQueryData<MessagesCache>(key, (old) =>
        old
          ? {
              ...old,
              pages: old.pages.map((page) => ({
                ...page,
                messages: fn(page.messages),
              })),
            }
          : old
      )
    },
    [qc, key]
  )

  const upsertMessage = useCallback(
    (message: ChatMessage) => {
      // Ignore anything that is not a real message.
      if (!isChatMessage(message)) return

      qc.setQueryData<MessagesCache>(key, (old) => {
        if (!old) return old

        const exists = old.pages.some((page) =>
          page.messages.some((item) => item.id === message.id)
        )

        if (exists) {
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              messages: page.messages.map((item) =>
                item.id === message.id ? message : item
              ),
            })),
          }
        }

        const [first, ...rest] = old.pages

        return first
          ? {
              ...old,
              pages: [
                {
                  ...first,
                  messages: [...first.messages, message],
                },
                ...rest,
              ],
            }
          : old
      })
    },
    [qc, key]
  )

  const applyReceipts = useCallback(
    (receipts: Receipt[]) => {
      if (!Array.isArray(receipts) || !receipts.length) return

      const byMessage = new Map<string, Receipt[]>()

      receipts.forEach((receipt) => {
        byMessage.set(receipt.messageId, [
          ...(byMessage.get(receipt.messageId) ?? []),
          receipt,
        ])
      })

      patchAll((list) =>
        list.map((message) => {
          const incoming = byMessage.get(message.id)
          if (!incoming) return message

          const existing = message.readReceipts ?? []
          const known = new Set(existing.map((receipt) => receipt.memberId))

          const fresh = incoming.filter(
            (receipt) => !known.has(receipt.memberId)
          )

          return fresh.length
            ? {
                ...message,
                readReceipts: [...existing, ...fresh],
              }
            : message
        })
      )
    },
    [patchAll]
  )

  // Socket event listeners and room subscription.
  useEffect(() => {
    if (!groupId) return

    const socket = getChatSocket()

    const joinRoom = () => {
      setConnected(false)

      socket.emit(
        "chat:join",
        { groupId },
        (ack?: { success: boolean; message?: string }) => {
          setConnected(Boolean(ack?.success))

          if (!ack?.success) {
            console.error("Chat room join failed:", ack?.message)
          }
        }
      )
    }

    const onConnect = () => {
      joinRoom()

      // Get messages that may have arrived while disconnected.
      qc.invalidateQueries({ queryKey: key })
    }

    const onDisconnect = () => {
      setConnected(false)
    }

    const onConnectError = (error: Error) => {
      console.error("Socket connection error:", error.message)
      setConnected(false)
    }

    // Only reloads the panel with shared files when it is open
    const refreshFiles = () =>
      void qc.invalidateQueries({ queryKey: ["chat", "files", groupId] })

    const onNew = (message: ChatMessage) => {
      if (message?.chatGroupId === groupId) {
        upsertMessage(message)
        if (message.fileUrl) refreshFiles()
      }
    }

    const onUpdated = (message: ChatMessage) => {
      if (message?.chatGroupId === groupId) {
        upsertMessage(message)
      }
    }

    const onDeleted = (payload: { id: string; chatGroupId: string }) => {
      if (payload?.chatGroupId === groupId) {
        patchAll((list) => list.filter((message) => message.id !== payload.id))
        refreshFiles()
      }
    }

    const onReadUpdated = (payload: { receipts: Receipt[] }) => {
      applyReceipts(payload?.receipts ?? [])
    }

    const onTypingStart = (payload: { userId: string; groupId: string }) => {
      if (payload.groupId !== groupId) return

      setTyping((current) => ({
        ...current,
        [payload.userId]: Date.now() + TYPING_TTL_MS,
      }))
    }

    const onTypingStop = (payload: { userId: string; groupId: string }) => {
      if (payload.groupId !== groupId) return

      setTyping((current) => {
        const { [payload.userId]: removed, ...rest } = current
        void removed
        return rest
      })
    }

    const onGroupUpdated = () => {
      qc.invalidateQueries({ queryKey: ["chat", "group"] })
    }

    socket.on("connect", onConnect)
    socket.on("disconnect", onDisconnect)
    socket.on("connect_error", onConnectError)

    socket.on("message:new", onNew)
    socket.on("message:updated", onUpdated)
    socket.on("message:deleted", onDeleted)
    socket.on("message:read:updated", onReadUpdated)

    socket.on("typing:start", onTypingStart)
    socket.on("typing:stop", onTypingStop)
    socket.on("group:updated", onGroupUpdated)

    // The socket may already be connected before this effect runs.
    if (socket.connected) {
      joinRoom()
    }

    return () => {
      socket.emit("chat:leave", { groupId })

      socket.off("connect", onConnect)
      socket.off("disconnect", onDisconnect)
      socket.off("connect_error", onConnectError)

      socket.off("message:new", onNew)
      socket.off("message:updated", onUpdated)
      socket.off("message:deleted", onDeleted)
      socket.off("message:read:updated", onReadUpdated)

      socket.off("typing:start", onTypingStart)
      socket.off("typing:stop", onTypingStop)
      socket.off("group:updated", onGroupUpdated)
    }
  }, [groupId, key, qc, upsertMessage, patchAll, applyReceipts])

  // Expire typing indicators if typing:stop is missed.
  useEffect(() => {
    if (!Object.keys(typing).length) return

    const timer = setInterval(() => {
      const now = Date.now()

      setTyping((current) =>
        Object.fromEntries(
          Object.entries(current).filter(([, expiry]) => expiry > now)
        )
      )
    }, 1500)

    return () => clearInterval(timer)
  }, [typing])

  // Send message.
  const send = useCallback(
    async (input: {
      content?: string
      replyToMessageId?: string | null
      attachment?: ChatAttachment | null
    }) => {
      const body = {
        content: input.content ?? "",
        type: input.attachment
          ? input.attachment.fileResourceType === "image"
            ? ("IMAGE" as const)
            : ("FILE" as const)
          : ("TEXT" as const),
        replyToMessageId: input.replyToMessageId ?? null,
        attachment: input.attachment ?? null,
      }

      const socket = getChatSocket()

      const saved = socket.connected
        ? await emitWithAck<ChatMessage>(socket, "message:send", {
            groupId,
            ...body,
          })
        : await chatApi.createMessage(groupId, body)

      upsertMessage(saved)
      return saved
    },
    [groupId, upsertMessage]
  )

  // Edit message.
  const edit = useCallback(
    async (messageId: string, content: string) => {
      const socket = getChatSocket()

      const saved = socket.connected
        ? await emitWithAck<ChatMessage>(socket, "message:edit", {
            messageId,
            content,
          })
        : await chatApi.editMessage(messageId, content)

      upsertMessage(saved)
      return saved
    },
    [upsertMessage]
  )

  // Mark messages as read.
  const markRead = useCallback(
    async (messageIds: string[]) => {
      for (let i = 0; i < messageIds.length; i += 100) {
        const chunk = messageIds.slice(i, i + 100)

        try {
          const socket = getChatSocket()

          const receipts = socket.connected
            ? await emitWithAck<Receipt[]>(socket, "message:read", {
                groupId,
                messageIds: chunk,
              })
            : await chatApi.markRead(groupId, chunk)

          applyReceipts(receipts)
          qc.invalidateQueries({ queryKey: ["chat", "unread"] })
        } catch (error) {
          console.error("Could not mark messages as read:", error)
        }
      }
    },
    [groupId, applyReceipts, qc]
  )

  // Opening the room (or returning to its tab) reads everything in it,
  // including older messages that are not loaded yet.
  useEffect(() => {
    if (!groupId) return

    const readAll = async () => {
      if (document.visibilityState !== "visible") return

      try {
        const socket = getChatSocket()
        const receipts = socket.connected
          ? await emitWithAck<Receipt[]>(socket, "chat:read-all", { groupId })
          : await chatApi.markRoomRead(groupId)
        applyReceipts(receipts)
        qc.invalidateQueries({ queryKey: ["chat", "unread"] })
      } catch (error) {
        console.error("Could not mark the room as read:", error)
      }
    }

    void readAll()
    document.addEventListener("visibilitychange", readAll)
    return () => document.removeEventListener("visibilitychange", readAll)
  }, [groupId, qc, applyReceipts])

  const typingRef = useRef({ lastSent: 0 })

  const notifyTyping = useCallback(
    (isTyping: boolean) => {
      const socket = getChatSocket()

      if (!socket.connected) return

      const now = Date.now()

      if (isTyping) {
        if (now - typingRef.current.lastSent < 2000) return

        typingRef.current.lastSent = now
        socket.emit("typing:start", { groupId })
      } else {
        typingRef.current.lastSent = 0
        socket.emit("typing:stop", { groupId })
      }
    },
    [groupId]
  )

  return {
    messages,
    isLoading: query.isPending,
    isError: query.isError,
    error: query.error,
    hasOlder: Boolean(query.hasNextPage),
    isFetchingOlder: query.isFetchingNextPage,
    fetchOlder: query.fetchNextPage,
    connected,
    typingUserIds: Object.keys(typing),
    send,
    edit,
    markRead,
    notifyTyping,
    refetch: query.refetch,
  }
}

export type { ChatMember }

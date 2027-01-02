// import apiClinet from "@/lib/apiCilent"
// import type {
//   ApiEnvelope,
//   ChatGroup,
//   ChatMember,
//   ChatMessage,
//   ChatMessagePolicy,
//   MessagesPage,
// } from "@/types/chat.types"

// type ReadReceiptRow = { messageId: string; memberId: string; seenAt: string }

// export function createCourseChatGroupApi(payload: { offeredCourseId: string }) {
//   return apiClinet("/chat/create-chat-group", {
//     method: "POST",
//     body: JSON.stringify(payload),
//   })
// }

// /**
//  * apiClinet resolves to the backend envelope ({ success, message, data }).
//  * The hooks only care about `data`, so unwrap it here and surface backend
//  * error messages as normal Errors.
//  */
// async function unwrap<T>(request: Promise<unknown>): Promise<T> {
//   const body = (await request) as ApiEnvelope<T> | null
//   if (!body || body.success === false) {
//     throw new Error(body?.message ?? "Request failed")
//   }
//   return body.data
// }

// /**
//  * ASSUMED endpoint (not in your backend yet): resolve the signed-in user's
//  * chat group for a course. Must return the group with `policy` and
//  * `myMembership`. Accepts the course id used by the sidebar links.
//  */
// export function getChatGroupByCourseApi(courseId: string) {
//   return unwrap<ChatGroup>(
//     apiClinet(`/chat/groups/by-course/${courseId}`, {
//       method: "GET",
//     })
//   )
// }

// /** ASSUMED endpoint: active members of a group, each with `user`. */
// export function getChatMembersApi(groupId: string) {
//   return unwrap<ChatMember[]>(
//     apiClinet(`/chat/groups/${groupId}/members`, {
//       method: "GET",
//     })
//   )
// }

// export function getChatMessagesApi(
//   groupId: string,
//   params: { cursor?: string; limit?: number }
// ) {
//   const query = new URLSearchParams()
//   if (params.limit) query.set("limit", String(params.limit))
//   if (params.cursor) query.set("cursor", params.cursor)

//   return unwrap<MessagesPage>(
//     apiClinet(`/chat/groups/${groupId}/messages?${query}`, {
//       method: "GET",
//     })
//   )
// }

// export function createChatMessageApi(
//   groupId: string,
//   payload: { content: string; type?: "TEXT"; replyToMessageId?: string | null }
// ) {
//   return unwrap<ChatMessage>(
//     apiClinet(`/chat/groups/${groupId}/messages`, {
//       method: "POST",
//       body: JSON.stringify(payload),
//     })
//   )
// }

// export function editChatMessageApi(messageId: string, content: string) {
//   return unwrap<ChatMessage>(
//     apiClinet(`/chat/messages/${messageId}`, {
//       method: "PATCH",
//       body: JSON.stringify({ content }),
//     })
//   )
// }

// export function markChatMessagesReadApi(groupId: string, messageIds: string[]) {
//   return unwrap<ReadReceiptRow[]>(
//     apiClinet(`/chat/groups/${groupId}/messages/read`, {
//       method: "POST",
//       body: JSON.stringify({ messageIds }),
//     })
//   )
// }

// export function updateChatPolicyApi(
//   groupId: string,
//   messagePolicy: ChatMessagePolicy
// ) {
//   return unwrap<unknown>(
//     apiClinet(`/chat/groups/${groupId}/policy`, {
//       method: "PATCH",
//       body: JSON.stringify({ messagePolicy }),
//     })
//   )
// }

// export function updateChatMemberPermissionApi(
//   groupId: string,
//   memberId: string,
//   canSendMessage: boolean
// ) {
//   return unwrap<unknown>(
//     apiClinet(`/chat/groups/${groupId}/members/permission/${memberId}`, {
//       method: "PATCH",
//       body: JSON.stringify({ canSendMessage }),
//     })
//   )
// }

// export function assignChatModeratorApi(groupId: string, memberId: string) {
//   return unwrap<unknown>(
//     apiClinet(`/chat/groups/${groupId}/moderator`, {
//       method: "PATCH",
//       body: JSON.stringify({ memberId }),
//     })
//   )
// }

// /** Grouped export so the hooks read as `chatApi.getMessages(...)`. */
// export const chatApi = {
//   getGroupByCourse: getChatGroupByCourseApi,
//   getMembers: getChatMembersApi,
//   getMessages: getChatMessagesApi,
//   createMessage: createChatMessageApi,
//   editMessage: editChatMessageApi,
//   markRead: markChatMessagesReadApi,
//   updatePolicy: updateChatPolicyApi,
//   updateMemberPermission: updateChatMemberPermissionApi,
//   assignModerator: assignChatModeratorApi,
// }
import apiClinet from "@/lib/apiCilent"
import type {
  ApiEnvelope,
  ChatAttachment,
  ChatFileKind,
  ChatFilesPage,
  ChatGroup,
  ChatMember,
  ChatMessage,
  ChatMessagePolicy,
  MessagesPage,
} from "@/types/chat.types"

type ReadReceiptRow = { messageId: string; memberId: string; seenAt: string }

export function createCourseChatGroupApi(payload: { offeredCourseId: string }) {
  return apiClinet("/chat/create-chat-group", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

/**
 * apiClinet resolves to the backend envelope ({ success, message, data }).
 * The hooks only care about `data`, so unwrap it here and surface backend
 * error messages as normal Errors.
 */
async function unwrap<T>(request: Promise<unknown>): Promise<T> {
  const body = (await request) as ApiEnvelope<T> | null
  if (!body || body.success === false) {
    throw new Error(body?.message ?? "Request failed")
  }
  return body.data
}

/**
 * ASSUMED endpoint (not in your backend yet): resolve the signed-in user's
 * chat group for a course. Must return the group with `policy` and
 * `myMembership`. Accepts the course id used by the sidebar links.
 */
export function getChatGroupByCourseApi(courseId: string) {
  return unwrap<ChatGroup>(
    apiClinet(`/chat/groups/by-course/${courseId}`, {
      method: "GET",
    })
  )
}

/** ASSUMED endpoint: active members of a group, each with `user`. */
export function getChatMembersApi(groupId: string) {
  return unwrap<ChatMember[]>(
    apiClinet(`/chat/groups/${groupId}/members`, {
      method: "GET",
    })
  )
}

export function getChatMessagesApi(
  groupId: string,
  params: { cursor?: string; limit?: number }
) {
  const query = new URLSearchParams()
  if (params.limit) query.set("limit", String(params.limit))
  if (params.cursor) query.set("cursor", params.cursor)

  return unwrap<MessagesPage>(
    apiClinet(`/chat/groups/${groupId}/messages?${query}`, {
      method: "GET",
    })
  )
}

/** Shared files of a group, newest first. */
export function getChatFilesApi(
  groupId: string,
  params: { kind: ChatFileKind; cursor?: string }
) {
  const query = new URLSearchParams({ kind: params.kind })
  if (params.cursor) query.set("cursor", params.cursor)

  return unwrap<ChatFilesPage>(
    apiClinet(`/chat/groups/${groupId}/files?${query}`, { method: "GET" })
  )
}

export function createChatMessageApi(
  groupId: string,
  payload: {
    content?: string
    type?: "TEXT" | "IMAGE" | "FILE"
    replyToMessageId?: string | null
    attachment?: ChatAttachment | null
  }
) {
  return unwrap<ChatMessage>(
    apiClinet(`/chat/groups/${groupId}/messages`, {
      method: "POST",
      body: JSON.stringify(payload),
    })
  )
}

export function editChatMessageApi(messageId: string, content: string) {
  return unwrap<ChatMessage>(
    apiClinet(`/chat/messages/${messageId}`, {
      method: "PATCH",
      body: JSON.stringify({ content }),
    })
  )
}

export function markChatMessagesReadApi(groupId: string, messageIds: string[]) {
  return unwrap<ReadReceiptRow[]>(
    apiClinet(`/chat/groups/${groupId}/messages/read`, {
      method: "POST",
      body: JSON.stringify({ messageIds }),
    })
  )
}

export interface UnreadCount {
  groupId: string
  offeredCourseId: string
  unreadCount: number
}

export function getChatUnreadCountsApi() {
  return unwrap<UnreadCount[]>(
    apiClinet("/chat/unread-counts", { method: "GET" })
  )
}

export function markChatRoomReadApi(groupId: string) {
  return unwrap<ReadReceiptRow[]>(
    apiClinet(`/chat/groups/${groupId}/read-all`, { method: "POST" })
  )
}

export function updateChatPolicyApi(
  groupId: string,
  messagePolicy: ChatMessagePolicy
) {
  return unwrap<unknown>(
    apiClinet(`/chat/groups/${groupId}/policy`, {
      method: "PATCH",
      body: JSON.stringify({ messagePolicy }),
    })
  )
}

export function updateChatMemberPermissionApi(
  groupId: string,
  memberId: string,
  canSendMessage: boolean
) {
  return unwrap<unknown>(
    apiClinet(`/chat/groups/${groupId}/members/permission/${memberId}`, {
      method: "PATCH",
      body: JSON.stringify({ canSendMessage }),
    })
  )
}

export function assignChatModeratorApi(groupId: string, memberId: string) {
  return unwrap<unknown>(
    apiClinet(`/chat/groups/${groupId}/moderator`, {
      method: "PATCH",
      body: JSON.stringify({ memberId }),
    })
  )
}

/** Grouped export so the hooks read as `chatApi.getMessages(...)`. */
export const chatApi = {
  getGroupByCourse: getChatGroupByCourseApi,
  getMembers: getChatMembersApi,
  getMessages: getChatMessagesApi,
  getFiles: getChatFilesApi,
  createMessage: createChatMessageApi,
  editMessage: editChatMessageApi,
  markRead: markChatMessagesReadApi,
  markRoomRead: markChatRoomReadApi,
  getUnreadCounts: getChatUnreadCountsApi,
  updatePolicy: updateChatPolicyApi,
  updateMemberPermission: updateChatMemberPermissionApi,
  assignModerator: assignChatModeratorApi,
}

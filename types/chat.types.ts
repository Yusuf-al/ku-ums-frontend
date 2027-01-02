export type ChatRole = "ADMIN" | "MODERATOR" | "MEMBER"
export type ChatMemberStatus = "ACTIVE" | "REMOVED" | "LEFT" | "BANNED"
export type ChatMessagePolicy =
  | "ALL_MEMBERS"
  | "SPECIFIC_STUDENTS"
  | "ADMIN_AND_MODERATOR_ONLY"
  | "ADMIN_ONLY"
export type ChatMessageType = "TEXT" | "IMAGE" | "FILE"

export interface ChatUser {
  id: string
  name: string
  profileImage?: string | null
  role?: string
}

/** A ChatGroupMember row, joined with its user. */
export interface ChatMember {
  id: string
  chatGroupId: string
  userId: string
  role: ChatRole
  status: ChatMemberStatus
  canSendMessage: boolean
  user: ChatUser
}

export interface ChatReadReceipt {
  messageId?: string
  memberId: string
  seenAt: string
}

export interface ChatReplyPreview {
  id: string
  content: string | null
  /** ChatGroupMember.id of the parent's sender. */
  senderId: string
  type: ChatMessageType
  /** Returned by the backend so quoted replies never depend on the members list. */
  sender?: { user?: { id: string; name: string } | null } | null
  fileName?: string | null
}

export interface ChatMessage {
  id: string
  chatGroupId: string
  /** ChatGroupMember.id of the sender (not the user id). */
  senderId: string
  content: string | null
  type: ChatMessageType
  replyToMessageId: string | null
  createdAt: string
  editedAt: string | null
  deletedAt: string | null
  sender: ChatMember
  replyTo: ChatReplyPreview | null
  readReceipts: ChatReadReceipt[]
  fileUrl?: string | null
  fileName?: string | null
  filePublicId?: string | null
  fileMimeType?: string | null
  fileSize?: number | null
  fileResourceType?: "image" | "video" | "raw" | null
}

export interface ChatGroup {
  id: string
  name: string
  offeredCourseId: string
  isActive: boolean
  policy: { messagePolicy: ChatMessagePolicy } | null
  /** The signed-in user's own membership in this group. */
  myMembership: ChatMember
}

export interface MessagesPage {
  messages: ChatMessage[]
  nextCursor: string | null
  hasMore: boolean
}

export interface ApiEnvelope<T> {
  success: boolean
  message: string
  data: T
}

export interface SocketAck<T = unknown> {
  success: boolean
  message?: string
  data?: T
}

export interface ChatAttachment {
  fileUrl: string
  filePublicId: string
  fileName: string
  fileMimeType: string
  fileSize: number
  fileResourceType: "image" | "video" | "raw"
}

export type ChatFileKind = "media" | "document"

/** One shared file. `id` is the id of its message. */
export interface ChatFile {
  id: string
  fileUrl: string
  fileName: string | null
  fileMimeType: string | null
  fileSize: number | null
  fileResourceType: "image" | "video" | "raw"
  createdAt: string
  sender: { user: { id: string; name: string } }
}

export interface ChatFilesPage {
  files: ChatFile[]
  nextCursor: string | null
}

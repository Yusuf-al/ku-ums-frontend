import type { ChatMessagePolicy, ChatRole } from "@/types/chat.types"

/**
 * Mirrors the backend rule so the UI can disable the input up front.
 * The server stays the source of truth and re-checks on every send.
 *
 * NOTE: ALL_MEMBERS returns true here (the intended behaviour). If your backend
 * still lets the per-member flag override ALL_MEMBERS, apply the one-line fix
 * from the review so the two agree.
 */
export function canSendMessage(
  role: ChatRole,
  policy: ChatMessagePolicy,
  memberCanSend: boolean
): boolean {
  if (role === "ADMIN") return true
  switch (policy) {
    case "ALL_MEMBERS":
      return true
    case "SPECIFIC_STUDENTS":
      return role === "MODERATOR" || memberCanSend
    case "ADMIN_AND_MODERATOR_ONLY":
      return role === "MODERATOR"
    case "ADMIN_ONLY":
    default:
      return false
  }
}

export function sendBlockedReason(
  role: ChatRole,
  policy: ChatMessagePolicy
): string {
  switch (policy) {
    case "SPECIFIC_STUDENTS":
      return "You haven't been given permission to send messages in this group."
    case "ADMIN_AND_MODERATOR_ONLY":
      return "Only teachers and the moderator can send messages right now."
    case "ADMIN_ONLY":
      return "Only teachers can send messages right now."
    default:
      return role === "MEMBER"
        ? "Messaging is disabled for you in this group."
        : "Messaging is disabled."
  }
}

export const canManageGroup = (role: ChatRole) =>
  role === "ADMIN" || role === "MODERATOR"

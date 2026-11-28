import type { ChatMessagePolicy, ChatRole } from "@/types/chat.types"

export const POLICY_OPTIONS: {
  value: ChatMessagePolicy
  label: string
  description: string
  short: string
}[] = [
  {
    value: "ALL_MEMBERS",
    label: "All members",
    description: "Every student in the course can send messages.",
    short: "Everyone can message",
  },
  {
    value: "SPECIFIC_STUDENTS",
    label: "Specific students",
    description: "Only students you switch on below can send messages.",
    short: "Selected students only",
  },
  {
    value: "ADMIN_AND_MODERATOR_ONLY",
    label: "Teachers & moderator",
    description: "Students are read-only. Teachers and the moderator can send.",
    short: "Teachers & moderator only",
  },
  {
    value: "ADMIN_ONLY",
    label: "Teachers only",
    description: "Only teachers can send messages.",
    short: "Teachers only",
  },
]

export const POLICY_SHORT: Record<ChatMessagePolicy, string> =
  Object.fromEntries(POLICY_OPTIONS.map((o) => [o.value, o.short])) as Record<
    ChatMessagePolicy,
    string
  >

export const ROLE_LABEL: Record<ChatRole, string> = {
  ADMIN: "Teacher",
  MODERATOR: "Moderator",
  MEMBER: "Student",
}

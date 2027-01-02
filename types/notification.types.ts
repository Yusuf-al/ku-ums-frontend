import type { IPaginationMeta } from "./profile.types"

export type NotificationType =
  | "ANNOUNCEMENT_APPROVAL_NEEDED"
  | "ANNOUNCEMENT_APPROVED"
  | "ANNOUNCEMENT_REJECTED"
  | "ANNOUNCEMENT_PUBLISHED"
  | "RESULTS_FINALIZED"
  | "RESULTS_SUBMITTED"
  | "RESULTS_PUBLISHED"
  | "ASSESSMENT_CREATED"
  | "ASSESSMENT_UPDATED"
  | "EXAM_ROUTINE_PUBLISHED"
  | "EXAM_ROUTINE_CHANGED"
  | "REGISTRATION_OPENED"
  | "REGISTRATION_APPROVED"
  | "REGISTRATION_REJECTED"
  | "STUDENT_ALERT"
  | "CLASS_CANCELLED"
  | "CLASS_MOVED"
  | "CLASS_RESTORED"

export interface INotification {
  id: string
  type: NotificationType
  title: string
  message: string
  /** Inside the user's own portal, e.g. "/announcements?id=..." */
  link: string
  entityId: string | null
  isRead: boolean
  createdAt: string
}

export interface INotificationList {
  data: INotification[]
  unreadCount: number
  meta: IPaginationMeta
}

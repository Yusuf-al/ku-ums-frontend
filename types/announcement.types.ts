import type { IPaginationMeta } from "./profile.types"

export type AnnouncementScope =
  "ADMISSION_SESSION" | "DISCIPLINE" | "SCHOOL" | "UNIVERSITY"

/** Recipients only ever get PUBLISHED */
export type AnnouncementStatus =
  "PENDING_APPROVAL" | "PUBLISHED" | "REJECTED" | "WITHDRAWN"

export type AnnouncementAuthority =
  "STAFF" | "DISCIPLINE_HEAD" | "SCHOOL_DEAN" | "SUPER_ADMIN"

/** WAITING = an earlier step comes first, SKIPPED = never reached */
export type AnnouncementDecision =
  "WAITING" | "PENDING" | "APPROVED" | "REJECTED" | "SKIPPED"

interface IPlace {
  id: string
  name: string
}

export interface IAnnouncement {
  id: string
  title: string
  /** Plain text */
  excerpt: string
  scope: AnnouncementScope
  admissionSession: string | null
  /** With a session: null = every discipline */
  discipline: IPlace | null
  school: IPlace | null
  status: AnnouncementStatus
  author: {
    name: string
    profileImage: string | null
    postedAs: AnnouncementAuthority
  }
  attachmentCount: number
  publishedAt: string | null
  createdAt: string
}

export interface IAnnouncementAttachment {
  id: string
  kind: "DOCUMENT" | "IMAGE"
  fileName: string
  fileMimeType: string
  fileSize: number
}

export interface IUploadedAttachment extends IAnnouncementAttachment {
  fileUrl: string
}

export interface IApprovalStep {
  level: AnnouncementAuthority
  /** The discipline or school of the post */
  place: string | null
  /** Who holds the post, null = vacant or the super admin */
  approver: string | null
  /** Who decides because the post is vacant */
  standIn: AnnouncementAuthority | null
}

export interface IApprovalDecision extends IApprovalStep {
  id: string
  decision: AnnouncementDecision
  decidedBy: string | null
  decidedAt: string | null
  remarks: string | null
}

export interface IAnnouncementDetails extends IAnnouncement {
  /** HTML, cleaned by the backend */
  content: string
  revision: number
  attachments: IAnnouncementAttachment[]
  /** null for recipients */
  approvals: IApprovalDecision[] | null
  can: {
    decide: boolean
    edit: boolean
    withdraw: boolean
    /** Missing while the backend is older than this page */
    delete?: boolean
  }
}

export interface IAnnouncementList {
  data: IAnnouncement[]
  meta: IPaginationMeta
}

export interface IAnnouncementQuery {
  scope?: string
  searchTerm?: string
  status?: string
  page?: number
  limit?: number
}

export interface IAnnouncementTarget {
  scope: AnnouncementScope
  admissionSession?: string
  disciplineId?: string
  schoolId?: string
}

export interface IApprovalRoute {
  postedAs: AnnouncementAuthority
  /** Empty = published as soon as it is saved */
  steps: IApprovalStep[]
}

export interface IAnnouncementOptions {
  canPost: boolean
  canApprove: boolean
  canPostToWholeSession: boolean
  disciplines: (IPlace & { admissionSessions: string[] })[]
  schools: IPlace[]
}

export interface ISaveAnnouncement extends IAnnouncementTarget {
  title: string
  content: string
  attachmentIds: string[]
}

export interface IDecideAnnouncement {
  id: string
  /** The version that was read: a newer one can't be approved unseen */
  revision: number
  remarks?: string
}

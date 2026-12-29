import type { IPaginationMeta } from "@/types/profile.types"

export type BusDeviceStatus =
  | "UNBOUND"
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "REVOKED"

/** A bus as the Super Admin sees it. The passkey is never sent */
export interface IBus {
  id: string
  busId: string
  registrationNumber: string
  route: string
  driverOneName: string
  driverOnePhone: string
  driverTwoName: string | null
  driverTwoPhone: string | null
  staffOneName: string
  staffOnePhone: string
  staffTwoName: string | null
  staffTwoPhone: string | null
  deviceUniqueId: string | null
  deviceStatus: BusDeviceStatus
  deviceApprovedAt: string | null
  pendingDeviceId: string | null
  pendingDeviceName: string | null
  pendingRequestedAt: string | null
  lastLatitude: number | null
  lastLongitude: number | null
  lastUpdatedAt: string | null
  isTrackingActive: boolean
  isActive: boolean
  isLocked: boolean
  lockedUntil: string | null
  failedLoginAttempts: number
  lastLoginAt: string | null
  createdAt: string
  updatedAt: string
}

export interface IBusList {
  data: IBus[]
  meta: IPaginationMeta
  /** Phones waiting for approval, whatever the filters are */
  pendingCount: number
}

export interface IBusQuery {
  page?: number
  limit?: number
  searchTerm?: string
  deviceStatus?: string
  isActive?: string
}

export interface ISaveBus {
  busId: string
  registrationNumber: string
  route: string
  driverOneName: string
  driverOnePhone: string
  driverTwoName: string | null
  driverTwoPhone: string | null
  staffOneName: string
  staffOnePhone: string
  staffTwoName: string | null
  staffTwoPhone: string | null
  /** Required when creating. Empty when editing = keep the current one */
  passkey: string
}

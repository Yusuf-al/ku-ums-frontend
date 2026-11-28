export type RoomType =
  | "CLASSROOM"
  | "CONFERENCE_ROOM"
  | "TEACHER_ROOM"
  | "OFFICE"
  | "LABORATORY"
  | "AUDITORIUM"
  | "SEMINAR_ROOM"
  | "LIBRARY"
  | "OTHER"

export type RoomStatus =
  "AVAILABLE" | "OCCUPIED" | "UNDER_MAINTENANCE" | "UNAVAILABLE"

export interface IAcademicBuilding {
  id: string
  name: string
  code: string
  floors: number
  location: string
  description: string | null
  totalClassrooms: number
  createdAt: string
  updatedAt: string
}

export interface IClassroom {
  id: string
  roomNo: string
  title: string
  description: string | null
  roomType: RoomType
  floorNo: number
  capacity: number | null
  status: RoomStatus
  academicBuildingId: string
  academicBuilding: Pick<IAcademicBuilding, "id" | "name" | "code">
  createdAt: string
  updatedAt: string
}

export interface IClassroomQuery {
  buildingId?: string
  roomType?: RoomType
  status?: RoomStatus
  floorNo?: number
}

export interface IListResponse<T> {
  success: boolean
  message: string
  count: number
  data: T[]
}

import type { IClassChange } from "@/lib/class-changes"

export type DayOfWeek =
  | "SUNDAY"
  | "MONDAY"
  | "TUESDAY"
  | "WEDNESDAY"
  | "THURSDAY"
  | "FRIDAY"
  | "SATURDAY"

export interface ClassScheduleItem {
  id: string
  day: DayOfWeek
  startTime: string // "01:00 PM"
  endTime: string // "02:00 PM"
  isActive?: boolean
  /** Classes of single dates that were cancelled or moved */
  changes?: IClassChange[]
  classroom: {
    id: string
    roomNo: string
    floorNo: number
    academicBuilding: {
      name: string
      location: string
    }
  }
  offeredCourse: {
    id: string
    academicTerm: string
    academicYear: string
    status: string
    disciplineId?: string
    course: {
      id: string
      courseCode: string
      title: string
      credit: string | number
    }
    instructorIds: string[]
  }
}

export interface ClassScheduleResponse {
  message?: string
  data: ClassScheduleItem[]
}

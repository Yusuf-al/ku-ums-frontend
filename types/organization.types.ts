/** A dean or a discipline head, as everyone may see them */
export interface ILeader {
  teacherId: string
  name: string
  profileImage: string | null
  designation: string | null
  officeLocation: string | null
  discipline: string
}

export interface ISchool {
  id: string
  name: string
  code: string
  description: string | null
  email: string | null
  phone: string | null
  location: string | null
  /** null = vacant */
  dean: ILeader | null
}

export interface IDiscipline extends Omit<ISchool, "location" | "dean"> {
  schoolId: string
  school: { id: string; name: string }
  /** null = vacant */
  head: ILeader | null
}

export interface ISchoolProfile extends ISchool {
  disciplines: Pick<
    IDiscipline,
    "id" | "name" | "code" | "description" | "head"
  >[]
}

export interface IProgram {
  name: string
  years: string | null
  offeredCredits: string | null
  requiredCredits: string | null
}

/** From the student handbook */
export interface IDisciplineOverview {
  iscedCode: string
  vision: string
  mission: string[]
  objectives: string[]
  highlights: string[]
  programs: IProgram[]
  facilities: { label: string; count: number }[]
  labs: string[]
  faculty: {
    professor?: number
    associateProfessor?: number
    assistantProfessor?: number
    lecturer?: number
  }
  studentTeacherRatio: string
}

export interface IDisciplineProfile extends Omit<
  IDiscipline,
  "school" | "schoolId"
> {
  school: { id: string; name: string; location: string | null }
  /** null for a discipline that is not in the handbook */
  overview: IDisciplineOverview | null
}

export interface IAppointLeader {
  /** School or discipline */
  id: string
  teacherId: string
}

/** What the super admin fills in, for a school as well as for a discipline */
export interface IOrganizationPayload {
  name: string
  code: string
  description: string | null
  email: string | null
  phone: string | null
  /** Schools only */
  location?: string | null
}

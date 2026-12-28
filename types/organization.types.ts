export interface ISchool {
  id: string
  name: string
  code: string
  description: string | null
  email: string | null
  phone: string | null
}

export interface IDiscipline extends ISchool {
  schoolId: string
  school: { id: string; name: string }
}

/** What the super admin fills in, for a school as well as for a discipline */
export interface IOrganizationPayload {
  name: string
  code: string
  description: string | null
  email: string | null
  phone: string | null
}

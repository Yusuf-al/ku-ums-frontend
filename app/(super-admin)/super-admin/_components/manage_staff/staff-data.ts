export type StaffStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED"

export interface Staff {
  id: string
  name: string
  email: string
  phone: string
  employeeId: string
  designation: string
  school: string
  discipline: string
  status: StaffStatus
  authority: string
  joinedAt: string
}

export const staffData: Staff[] = [
  {
    id: "staff-001",
    name: "Md. Abdullah Al Mamun",
    email: "mamun@ku.ac.bd",
    phone: "01710000001",
    employeeId: "KU-ST-001",
    designation: "Administrative Officer",
    school: "School of Science, Engineering and Technology",
    discipline: "Computer Science and Engineering",
    status: "ACTIVE",
    authority: "Staff Management",
    joinedAt: "2024-01-15",
  },
  {
    id: "staff-002",
    name: "Nusrat Jahan",
    email: "nusrat@ku.ac.bd",
    phone: "01710000002",
    employeeId: "KU-ST-002",
    designation: "Office Assistant",
    school: "School of Life Science",
    discipline: "Biotechnology",
    status: "ACTIVE",
    authority: "Academic Operations",
    joinedAt: "2023-06-10",
  },
  {
    id: "staff-003",
    name: "Mohammad Rahman",
    email: "rahman@ku.ac.bd",
    phone: "01710000003",
    employeeId: "KU-ST-003",
    designation: "Accounts Officer",
    school: "Administration",
    discipline: "Finance Office",
    status: "INACTIVE",
    authority: "Finance Management",
    joinedAt: "2022-03-20",
  },
  {
    id: "staff-004",
    name: "Farzana Akter",
    email: "farzana@ku.ac.bd",
    phone: "01710000004",
    employeeId: "KU-ST-004",
    designation: "IT Officer",
    school: "School of Science, Engineering and Technology",
    discipline: "Computer Science and Engineering",
    status: "ACTIVE",
    authority: "System Administration",
    joinedAt: "2025-02-01",
  },
  {
    id: "staff-005",
    name: "Saiful Islam",
    email: "saiful@ku.ac.bd",
    phone: "01710000005",
    employeeId: "KU-ST-005",
    designation: "Office Assistant",
    school: "School of Arts and Humanities",
    discipline: "English",
    status: "SUSPENDED",
    authority: "No authority assigned",
    joinedAt: "2021-09-12",
  },
]

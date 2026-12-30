import type { TermRegistrationStatus } from "./term.types"

export interface IPaymentConfig {
  /** Off on the server = nothing about payments is shown */
  enabled: boolean
  canPayOnline: boolean
}

/** A bill, and once it is paid also the payment slip */
export interface ITermPayment {
  id: string
  slipNo: string
  status: "UNPAID" | "PAID"
  termName: string
  academicSession: string
  academicYear: string
  academicTerm: string
  studentId: string
  studentName: string
  disciplineName: string
  admissionSession: string | null
  credits: number
  courses: { courseCode: string; title: string; credits: number }[]
  feeItems: { label: string; amount: number }[]
  amount: number
  paidAt: string | null
  method: string | null
  transactionId: string | null
}

export interface IMyPayment extends ITermPayment {
  registrationStatus: TermRegistrationStatus | null
}

export interface IManagedPayment extends ITermPayment {
  /** Paid twice, or marked as risky by the payment service */
  needsReview: boolean
}

export interface ITermPaymentQuery {
  page?: number
  limit?: number
  searchTerm?: string
  admissionSession?: string
  academicYear?: string
  /** Super admin only: the server ignores it for staff */
  disciplineId?: string
}

export interface ITermPaymentList {
  /** null = no term is running */
  term: { id: string; name: string; academicSession: string } | null
  summary: { paid: number; unpaid: number; collected: number }
  admissionSessions: string[]
  payments: IManagedPayment[]
}

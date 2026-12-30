import apiClinet from "@/lib/apiCilent"
import type {
  IMyPayment,
  IPaymentConfig,
  ITermPayment,
  ITermPaymentList,
  ITermPaymentQuery,
} from "@/types/payment.types"
import type { IApiResponse } from "@/types/termResult.types"

const BASE = "/payment"

export function getPaymentConfigApi() {
  return apiClinet<IApiResponse<IPaymentConfig>>(`${BASE}/config`)
}

/** The bill of the current term, or null */
export function getMyPaymentApi() {
  return apiClinet<IApiResponse<IMyPayment | null>>(`${BASE}/me/current`, {
    credentials: "include",
  })
}

/** Paid terms, completed ones too */
export function getMySlipsApi() {
  return apiClinet<IApiResponse<ITermPayment[]>>(`${BASE}/me/slips`, {
    credentials: "include",
  })
}

export function startPaymentApi() {
  return apiClinet<IApiResponse<{ paymentUrl: string }>>(`${BASE}/me/pay`, {
    method: "POST",
    credentials: "include",
    body: { client: "web" },
  })
}

/** Always the current term. Staff get their own discipline only */
export function getTermPaymentsApi(query: ITermPaymentQuery) {
  return apiClinet<IApiResponse<ITermPaymentList> & { meta: { total: number } }>(
    `${BASE}/term`,
    { credentials: "include", query }
  )
}

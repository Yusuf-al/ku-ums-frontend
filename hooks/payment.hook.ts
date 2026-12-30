import {
  getMyPaymentApi,
  getMySlipsApi,
  getPaymentConfigApi,
  getTermPaymentsApi,
  startPaymentApi,
} from "@/api/payment.api"
import type { ITermPaymentQuery } from "@/types/payment.types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

export const PAYMENT_KEYS = {
  all: ["payment"] as const,
  config: ["payment", "config"] as const,
  mine: ["payment", "mine"] as const,
  slips: ["payment", "slips"] as const,
  term: ["payment", "term"] as const,
}

/**
 * ENABLE_PAYMENT_MODULE on the server decides. Until the answer is there, and when
 * the server does not know payments at all, they count as off.
 */
export function usePaymentConfig() {
  const { data } = useQuery({
    queryKey: PAYMENT_KEYS.config,
    queryFn: async () => (await getPaymentConfigApi()).data,
    staleTime: 5 * 60 * 1000,
    retry: false,
  })

  return {
    enabled: data?.enabled ?? false,
    canPayOnline: data?.canPayOnline ?? false,
  }
}

export function useMyPayment() {
  const { enabled } = usePaymentConfig()

  return useQuery({
    queryKey: PAYMENT_KEYS.mine,
    queryFn: async () => (await getMyPaymentApi()).data,
    enabled,
  })
}

export function useMySlips() {
  const { enabled } = usePaymentConfig()

  return useQuery({
    queryKey: PAYMENT_KEYS.slips,
    queryFn: async () => (await getMySlipsApi()).data,
    enabled,
  })
}

export function useStartPayment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: startPaymentApi,
    // It fails too when an earlier payment was found: the bill is paid then
    onError: () =>
      queryClient.invalidateQueries({ queryKey: PAYMENT_KEYS.all }),
  })
}

export function useTermPayments(query: ITermPaymentQuery) {
  const { enabled } = usePaymentConfig()

  return useQuery({
    queryKey: [...PAYMENT_KEYS.term, query],
    queryFn: () => getTermPaymentsApi(query),
    placeholderData: (previousData) => previousData,
    enabled,
  })
}

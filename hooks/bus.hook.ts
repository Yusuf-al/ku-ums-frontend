import {
  busDeviceActionApi,
  createBusApi,
  getBusesApi,
  setBusActiveApi,
  updateBusApi,
} from "@/api/bus.api"
import type { IBusQuery } from "@/types/bus.types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

export const BUS_KEYS = {
  all: ["buses"] as const,
  list: ["buses", "list"] as const,
}

export function useBuses(query: IBusQuery) {
  return useQuery({
    queryKey: [...BUS_KEYS.list, query],
    queryFn: async () => (await getBusesApi(query)).data,
    placeholderData: (previousData) => previousData,
    // A phone may ask for approval at any moment
    refetchInterval: 30_000,
    retry: false,
  })
}

/** Refetches after a failure too: someone else may have changed the bus meanwhile */
function useBusInvalidation() {
  const queryClient = useQueryClient()

  return () => queryClient.invalidateQueries({ queryKey: BUS_KEYS.all })
}

export function useCreateBus() {
  const invalidate = useBusInvalidation()

  return useMutation({ mutationFn: createBusApi, onSuccess: invalidate })
}

export function useUpdateBus() {
  const invalidate = useBusInvalidation()

  return useMutation({ mutationFn: updateBusApi, onSuccess: invalidate })
}

export function useSetBusActive() {
  const invalidate = useBusInvalidation()

  return useMutation({ mutationFn: setBusActiveApi, onSettled: invalidate })
}

export function useBusDeviceAction() {
  const invalidate = useBusInvalidation()

  return useMutation({ mutationFn: busDeviceActionApi, onSettled: invalidate })
}

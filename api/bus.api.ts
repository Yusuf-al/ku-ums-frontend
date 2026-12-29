import apiClinet from "@/lib/apiCilent"
import type { IBus, IBusList, IBusQuery, ISaveBus } from "@/types/bus.types"
import type { IApiResponse } from "@/types/termResult.types"

const BASE = "/bus"

export function getBusesApi(query: IBusQuery) {
  return apiClinet<IApiResponse<IBusList>>(BASE, {
    credentials: "include",
    query,
  })
}

export function createBusApi(payload: ISaveBus) {
  return apiClinet<IApiResponse<IBus>>(BASE, {
    method: "POST",
    credentials: "include",
    body: payload,
  })
}

export function updateBusApi({
  id,
  payload,
}: {
  id: string
  payload: ISaveBus
}) {
  return apiClinet<IApiResponse<IBus>>(`${BASE}/${id}`, {
    method: "PATCH",
    credentials: "include",
    body: payload,
  })
}

export function setBusActiveApi({
  id,
  isActive,
}: {
  id: string
  isActive: boolean
}) {
  return apiClinet<IApiResponse<IBus>>(`${BASE}/${id}/active`, {
    method: "PATCH",
    credentials: "include",
    body: { isActive },
  })
}

export type BusDeviceAction = "approve" | "revoke" | "reset"

export function busDeviceActionApi({
  id,
  action,
}: {
  id: string
  action: BusDeviceAction
}) {
  return apiClinet<IApiResponse<IBus>>(`${BASE}/${id}/device/${action}`, {
    method: "POST",
    credentials: "include",
  })
}

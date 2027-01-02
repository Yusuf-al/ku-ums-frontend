import {
  approveAnnouncementApi,
  createAnnouncementApi,
  deleteAnnouncementApi,
  downloadAnnouncementFileApi,
  getAnnouncementApi,
  getAnnouncementApprovalsApi,
  getAnnouncementFeedApi,
  getAnnouncementOptionsApi,
  getApprovalRouteApi,
  getMyAnnouncementsApi,
  rejectAnnouncementApi,
  resubmitAnnouncementApi,
  uploadAnnouncementFileApi,
  withdrawAnnouncementApi,
} from "@/api/announcement.api"
import type {
  IAnnouncementQuery,
  IAnnouncementTarget,
  ISaveAnnouncement,
} from "@/types/announcement.types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

/** Everything starts with "announcements", so one invalidation covers all of it */
export const ANNOUNCEMENT_KEYS = {
  all: ["announcements"] as const,
  feed: ["announcements", "feed"] as const,
  mine: ["announcements", "mine"] as const,
  approvals: ["announcements", "approvals"] as const,
  details: ["announcements", "details"] as const,
  options: ["announcements", "options"] as const,
  route: ["announcements", "route"] as const,
}

export function useAnnouncementFeed(query: IAnnouncementQuery) {
  return useQuery({
    queryKey: [...ANNOUNCEMENT_KEYS.feed, query],
    queryFn: async () => (await getAnnouncementFeedApi(query)).data,
    placeholderData: (previousData) => previousData,
    retry: false,
  })
}

export function useMyAnnouncements(query: IAnnouncementQuery) {
  return useQuery({
    queryKey: [...ANNOUNCEMENT_KEYS.mine, query],
    queryFn: async () => (await getMyAnnouncementsApi(query)).data,
    placeholderData: (previousData) => previousData,
    retry: false,
  })
}

export function useAnnouncementApprovals(
  query: IAnnouncementQuery,
  enabled = true
) {
  return useQuery({
    queryKey: [...ANNOUNCEMENT_KEYS.approvals, query],
    queryFn: async () => (await getAnnouncementApprovalsApi(query)).data,
    placeholderData: (previousData) => previousData,
    enabled,
    retry: false,
  })
}

export function useAnnouncement(id: string) {
  return useQuery({
    queryKey: [...ANNOUNCEMENT_KEYS.details, id],
    queryFn: async () => (await getAnnouncementApi(id)).data,
    enabled: !!id,
    retry: false,
  })
}

/** What the user may do, and the audiences they may post to */
export function useAnnouncementOptions() {
  return useQuery({
    queryKey: ANNOUNCEMENT_KEYS.options,
    queryFn: async () => (await getAnnouncementOptionsApi()).data,
    retry: false,
  })
}

/** Who has to approve. null = the audience is not chosen yet */
export function useApprovalRoute(target: IAnnouncementTarget | null) {
  return useQuery({
    queryKey: [...ANNOUNCEMENT_KEYS.route, target],
    queryFn: async () =>
      (await getApprovalRouteApi(target as IAnnouncementTarget)).data,
    enabled: !!target,
    retry: false,
  })
}

/** Refetches after a failure too: it usually means someone else was faster */
function useAnnouncementInvalidation() {
  const queryClient = useQueryClient()

  return () =>
    queryClient.invalidateQueries({ queryKey: ANNOUNCEMENT_KEYS.all })
}

/** Creates one, or submits a rejected one again when there is an id */
export function useSaveAnnouncement(rejectedId?: string) {
  const invalidate = useAnnouncementInvalidation()

  return useMutation({
    mutationFn: (payload: ISaveAnnouncement) =>
      rejectedId
        ? resubmitAnnouncementApi(rejectedId, payload)
        : createAnnouncementApi(payload),
    onSettled: invalidate,
  })
}

export function useApproveAnnouncement() {
  const invalidate = useAnnouncementInvalidation()

  return useMutation({
    mutationFn: approveAnnouncementApi,
    onSettled: invalidate,
  })
}

export function useRejectAnnouncement() {
  const invalidate = useAnnouncementInvalidation()

  return useMutation({
    mutationFn: rejectAnnouncementApi,
    onSettled: invalidate,
  })
}

export function useWithdrawAnnouncement() {
  const invalidate = useAnnouncementInvalidation()

  return useMutation({
    mutationFn: withdrawAnnouncementApi,
    onSettled: invalidate,
  })
}

export function useDeleteAnnouncement() {
  const queryClient = useQueryClient()
  const invalidate = useAnnouncementInvalidation()

  return useMutation({
    mutationFn: deleteAnnouncementApi,
    // Not the details: the open dialog would ask for what is gone
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ANNOUNCEMENT_KEYS.all,
        predicate: ({ queryKey }) => queryKey[1] !== "details",
      }),
    onError: invalidate,
  })
}

/** Nothing to refetch: a file belongs to no announcement until it is saved */
export function useUploadAnnouncementFile() {
  return useMutation({ mutationFn: uploadAnnouncementFileApi })
}

export function useDownloadAnnouncementFile() {
  return useMutation({ mutationFn: downloadAnnouncementFileApi })
}

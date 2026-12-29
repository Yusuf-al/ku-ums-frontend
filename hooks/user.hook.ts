import { getUserDataApi } from "@/api/auth.api"
import { createUserApi } from "@/api/user.api"
import { changeUserPasswordApi } from "@/api/user.api"
import { reconnectChatSocket } from "@/lib/chat.socket"
import { useMutation, useQuery } from "@tanstack/react-query"

export function useCreateUser() {
  return useMutation({
    mutationFn: createUserApi,
  })
}

export function useUserProfile() {
  return useQuery({
    queryKey: ["auth-user"],
    queryFn: getUserDataApi,
    retry: false,
    refetchOnWindowFocus: false,
  })
}

export function useChangePassword() {
  return useMutation({
    mutationFn: changeUserPasswordApi,
    onSuccess: reconnectChatSocket,
  })
}

import { notifyWelcomeEmail } from "@/lib/welcomeEmail"
import { createStaffApi } from "@/api/sa.api"
import { useMutation } from "@tanstack/react-query"

export function useCreateStaff() {
  return useMutation({
    mutationFn: createStaffApi,
    onSuccess: notifyWelcomeEmail,
  })
}

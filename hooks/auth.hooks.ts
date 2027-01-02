import {
  forgetPasswordApi,
  LoginApi,
  LogOutApi,
  logoutOtherDevicesApi,
  resendOtpApi,
  resetPasswordApi,
  sendVerificationOTPApi,
  verifyEmailApi,
} from "@/api/auth.api"
import { closeChatSocket, reconnectChatSocket } from "@/lib/chat.socket"
import { useMutation } from "@tanstack/react-query"

export function useLogin() {
  return useMutation({
    mutationFn: LoginApi,
    // The last session may have ended without a logout
    onSuccess: closeChatSocket,
  })
}

export function useForgetPassword() {
  return useMutation({
    mutationFn: forgetPasswordApi,
  })
}

export function useResetPassword() {
  return useMutation({
    mutationFn: resetPasswordApi,
  })
}

export function useResendOtp() {
  return useMutation({
    mutationFn: resendOtpApi,
  })
}

export function useLogout() {
  return useMutation({
    mutationFn: LogOutApi,
    // Also when the server could not be reached
    onSettled: closeChatSocket,
  })
}

export function useLogoutOtherDevices() {
  return useMutation({
    mutationFn: logoutOtherDevicesApi,
    onSuccess: reconnectChatSocket,
  })
}

export function useVerifyEmail() {
  return useMutation({
    mutationFn: verifyEmailApi,
  })
}
export function useEmailVerifyOTP() {
  return useMutation({
    mutationFn: sendVerificationOTPApi,
  })
}

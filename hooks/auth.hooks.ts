import {
  forgetPasswordApi,
  LoginApi,
  LogOutApi,
  resendOtpApi,
  resetPasswordApi,
  sendVerificationOTPApi,
  verifyEmailApi,
} from "@/api/auth.api"
import { useMutation } from "@tanstack/react-query"

export function useLogin() {
  return useMutation({
    mutationFn: LoginApi,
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

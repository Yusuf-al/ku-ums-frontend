import apiClinet from "@/lib/apiCilent"

export function LoginApi(payload: { uid: string; password: string }) {
  return apiClinet("/auth/login", {
    method: "POST",
    body: payload,
  })
}

export function LogOutApi() {
  return apiClinet("/auth/logout", {
    method: "POST",
    credentials: "include",
  })
}

/** The backend answers with new cookies, so this device stays logged in */
export function logoutOtherDevicesApi() {
  return apiClinet("/auth/logout-other-devices", { method: "POST" })
}

export function getUserDataApi() {
  return apiClinet(`/user/user-data`, {
    credentials: "include",
  })
}

export function forgetPasswordApi(payload: { email: string }) {
  return apiClinet("/auth/forget-password", {
    method: "POST",
    body: payload,
  })
}

export function resetPasswordApi(payload: {
  uid: string
  email: string
  password: string
  otp: string
}) {
  return apiClinet("/auth/reset-password", {
    method: "POST",
    body: payload,
  })
}

export function resendOtpApi(payload: { email: string }) {
  return apiClinet("/auth/resend-otp", {
    method: "POST",
    body: payload,
  })
}

export function verifyEmailApi(payload: { email: string; otp: string }) {
  return apiClinet("/user/verify-email", {
    method: "POST",
    body: payload,
  })
}

export function sendVerificationOTPApi(payload: { email: string }) {
  return apiClinet("/user/verify-otp", {
    method: "POST",
    body: payload,
  })
}

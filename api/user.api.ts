import apiClinet from "@/lib/apiCilent"
import { IUser } from "@/types/user.types"

export function createUserApi(payload: IUser) {
  const formData = new FormData()

  formData.append("name", payload.name)
  formData.append("email", payload.email)
  formData.append("phone", payload.phone)
  formData.append("passwordHash", payload.passwordHash!)
  formData.append("role", payload.role)

  if (payload.profileImage) {
    formData.append("profileImage", payload.profileImage)
  }

  return apiClinet("/user/create-user", {
    method: "POST",
    body: formData,
  })
}

export function changeUserPasswordApi(payload: {
  oldPassword: string
  newPassword: string
  email: string
}) {
  return apiClinet("/user/change-password", {
    method: "POST",
    credentials: "include",
    body: JSON.stringify(payload),
  })
}

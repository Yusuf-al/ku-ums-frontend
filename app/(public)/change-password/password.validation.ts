import { z } from "zod"

const newPasswordSchema = z
  .string()
  .min(6, "Password must be at least 6 characters long.")
  .regex(/[a-z]/, "Password must contain at least 1 lowercase letter.")
  .regex(/[A-Z]/, "Password must contain at least 1 uppercase letter.")
  .regex(/[0-9]/, "Password must contain at least 1 number.")
  .regex(
    /[^A-Za-z0-9]/,
    "Password must contain at least 1 special character."
  )

/** The form on the settings page */
export const settingsPasswordSchema = z
  .object({
    oldPassword: z.string().min(1, "Current password is required."),
    newPassword: newPasswordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  .refine((data) => data.newPassword !== data.oldPassword, {
    message: "New password must be different from the current password.",
    path: ["newPassword"],
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  })

export const changePasswordValidationSchema = z
  .object({
    email: z.string("Invalid email address."),

    oldPassword: z.string().min(1, "Current password is required."),

    newPassword: newPasswordSchema,

    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  })

import { z } from "zod"

export const changePasswordValidationSchema = z
  .object({
    email: z.string("Invalid email address."),

    oldPassword: z.string().min(1, "Current password is required."),

    newPassword: z
      .string()
      .min(6, "Password must be at least 6 characters long.")
      .regex(/[a-z]/, "Password must contain at least 1 lowercase letter.")
      .regex(/[A-Z]/, "Password must contain at least 1 uppercase letter.")
      .regex(/[0-9]/, "Password must contain at least 1 number.")
      .regex(
        /[^A-Za-z0-9]/,
        "Password must contain at least 1 special character."
      ),

    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  })

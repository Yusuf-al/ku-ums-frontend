import { toast } from "sonner"

/** After creating a student, teacher or staff member: says if the email went out */
export function notifyWelcomeEmail(response: {
  data?: { emailSent?: boolean }
}) {
  if (response.data?.emailSent) {
    toast.success("Welcome email sent with the login details.")
  } else {
    toast.warning(
      "The account was created, but the welcome email could not be sent. Please give the login details in person.",
      { duration: 10000 }
    )
  }
}

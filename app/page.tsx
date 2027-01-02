import { redirect } from "next/navigation"

// The login page sends people who are already logged in to their dashboard
export default function Page() {
  redirect("/login")
}

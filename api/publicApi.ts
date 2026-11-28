import { ofetch } from "ofetch"

export const addressData = await ofetch(
  "https://bdapis.com/api/v1.2/districts",
  {
    method: "GET",
  }
)

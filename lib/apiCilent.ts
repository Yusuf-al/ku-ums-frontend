import { ofetch, type FetchOptions } from "ofetch"

const BASE_URL = process.env.NEXT_PUBLIC_BASE_API

const client = ofetch.create({
  baseURL: BASE_URL,
  credentials: "include",
})

let refreshing: Promise<boolean> | null = null

/** Many requests can fail at once; they all wait for the same refresh */
function refreshSession() {
  refreshing ??= client("/auth/refresh-token", { method: "POST" })
    .then(() => true)
    .catch(() => false)
    .finally(() => {
      refreshing = null
    })

  return refreshing
}

/**
 * ofetch says only `[POST] "https://...": 409`. The backend's reason is in the body,
 * so it becomes the message that every page shows.
 */
function withServerMessage(error: unknown) {
  const message = (error as { data?: { message?: unknown } }).data?.message
  if (error instanceof Error && typeof message === "string" && message) {
    error.message = message
  }
  return error
}

/**
 * The access token lasts a day, the refresh token a week. On a 401 the session
 * is renewed in the background and the request is sent once more.
 */
// `any` like ofetch itself, so callers without a type keep working
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function apiClinet<T = any>(
  request: string,
  options?: FetchOptions<"json">
): Promise<T> {
  try {
    return await client<T>(request, options)
  } catch (error) {
    const isExpired = (error as { status?: number }).status === 401
    // A 401 from login means wrong credentials, not an old session
    if (
      !isExpired ||
      request.startsWith("/auth/") ||
      !(await refreshSession())
    ) {
      throw withServerMessage(error)
    }

    try {
      return await client<T>(request, options)
    } catch (retryError) {
      throw withServerMessage(retryError)
    }
  }
}

export default apiClinet

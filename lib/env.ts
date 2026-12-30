/** Address of the backend, e.g. https://example.com/api/v1, without a slash at the end */
export function apiBase(): string {
  const url = process.env.NEXT_PUBLIC_BASE_API
  // No fallback: a deployed site would quietly send its requests to localhost
  if (!url) throw new Error("NEXT_PUBLIC_BASE_API is not set")
  return url.replace(/\/$/, "")
}

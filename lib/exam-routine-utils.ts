export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  if (error instanceof Error) {
    return error.message || fallback
  }

  if (typeof error === "string") {
    return error
  }

  if (error && typeof error === "object") {
    const err = error as {
      message?: string
      response?: {
        data?: {
          message?: string
          errorMessages?: { message?: string }[]
        }
      }
    }

    return (
      err.response?.data?.errorMessages?.[0]?.message ||
      err.response?.data?.message ||
      err.message ||
      fallback
    )
  }

  return fallback
}

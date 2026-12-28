/** Everything starts with "schools", so one invalidation covers all of it */
export const SCHOOL_KEYS = {
  all: ["schools"] as const,
  list: () => [...SCHOOL_KEYS.all, "list"] as const,
  detail: (id: string) => [...SCHOOL_KEYS.all, "detail", id] as const,
}

/** Everything starts with "disciplines" */
export const DISCIPLINE_KEYS = {
  all: ["disciplines"] as const,
  list: () => [...DISCIPLINE_KEYS.all, "list"] as const,
  detail: (id: string) => [...DISCIPLINE_KEYS.all, "detail", id] as const,
}

import type { NextConfig } from "next"
import { PHASE_PRODUCTION_BUILD } from "next/constants"

const nextConfig: NextConfig = {}

export default function config(phase: string): NextConfig {
  // The value is written into the build, so it cannot be added afterwards
  if (phase === PHASE_PRODUCTION_BUILD && !process.env.NEXT_PUBLIC_BASE_API) {
    throw new Error("Set NEXT_PUBLIC_BASE_API before building the website")
  }

  return nextConfig
}

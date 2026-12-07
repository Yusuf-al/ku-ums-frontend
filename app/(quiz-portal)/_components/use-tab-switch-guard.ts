/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/refs */
// hooks/use-tab-switch-guard.ts
"use client"

import { useEffect, useRef, useState } from "react"

interface Options {
  /** Turn the guard off while submitting or after the quiz is done */
  enabled: boolean
  /** Seconds the student has to come back */
  graceSeconds?: number
  /** Called once when the grace period runs out */
  onExpire: () => void
}

/**
 * Detects the student leaving the quiz (tab switch, minimise, window blur).
 * A countdown starts at once. Coming back in time cancels it; running out
 * calls `onExpire`.
 */
export function useTabSwitchGuard({
  enabled,
  graceSeconds = 5,
  onExpire,
}: Options) {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null)
  const [awayCount, setAwayCount] = useState(0)

  const onExpireRef = useRef(onExpire)
  onExpireRef.current = onExpire

  useEffect(() => {
    if (!enabled) {
      setSecondsLeft(null)
      return
    }

    const graceMs = graceSeconds * 1000
    let leftAt: number | null = null
    let timer: ReturnType<typeof setInterval> | null = null
    let expired = false

    const stopTimer = () => {
      if (timer) {
        clearInterval(timer)
        timer = null
      }
    }

    const expire = () => {
      if (expired) return
      expired = true
      stopTimer()
      leftAt = null
      setSecondsLeft(0)
      onExpireRef.current()
    }

    const tick = () => {
      if (leftAt === null) return
      const left = graceMs - (Date.now() - leftAt)
      if (left <= 0) return expire()
      setSecondsLeft(Math.ceil(left / 1000))
    }

    const leave = () => {
      if (leftAt !== null || expired) return
      leftAt = Date.now()
      setAwayCount((c) => c + 1)
      setSecondsLeft(graceSeconds)
      timer = setInterval(tick, 250)
    }

    const back = () => {
      if (leftAt === null || expired) return

      // Browsers slow timers down in background tabs, so judge by the clock
      // instead of trusting that the interval fired on time.
      if (Date.now() - leftAt >= graceMs) return expire()

      stopTimer()
      leftAt = null
      setSecondsLeft(null)
    }

    // Away = tab hidden OR window not focused. Back = visible AND focused.
    const check = () => {
      if (document.hidden || !document.hasFocus()) leave()
      else back()
    }

    document.addEventListener("visibilitychange", check)
    window.addEventListener("blur", check)
    window.addEventListener("focus", check)

    return () => {
      document.removeEventListener("visibilitychange", check)
      window.removeEventListener("blur", check)
      window.removeEventListener("focus", check)
      stopTimer()
    }
  }, [enabled, graceSeconds])

  return { secondsLeft, awayCount }
}

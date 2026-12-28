'use client'

import { useEffect, useRef } from 'react'
import { setBigInView } from '@/lib/listen'

/** While a big player is on the screen, the small one is not needed. */
export function useBigInView(mine: boolean) {
  const box = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = box.current
    if (!mine || !el) return
    const watch = new IntersectionObserver(([entry]) => setBigInView(entry.isIntersecting), { threshold: 0.25 })
    watch.observe(el)
    return () => {
      watch.disconnect()
      setBigInView(false)
    }
  }, [mine])
  return box
}

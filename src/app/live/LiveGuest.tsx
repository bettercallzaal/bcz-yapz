'use client'

import { useEffect, useState } from 'react'
import { nextScheduled } from '@/lib/upcoming-state'
import type { Upcoming } from '@/lib/upcoming'

export function LiveGuest({ upcoming }: { upcoming: Upcoming[] }) {
  const [next, setNext] = useState<Upcoming | null>(null)
  useEffect(() => {
    function refresh() {
      const now = Date.now()
      setNext(nextScheduled(upcoming, now))
    }
    const first = setTimeout(refresh, 0)
    const interval = setInterval(refresh, 30_000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearTimeout(first)
      clearInterval(interval)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [upcoming])
  if (!next) return null
  return (
    <section className="mt-8 rounded-2xl border border-gold/30 bg-gold/5 p-6">
      <p className="text-sm font-semibold text-gold">
        Coming up with {next.guest} &middot;{' '}
        <time dateTime={next.starts_at}>
          {new Date(next.starts_at).toLocaleString(undefined, {
            dateStyle: 'medium',
            timeStyle: 'short',
          })}
        </time>
      </p>
      <h2 className="mt-2 text-xl font-bold">{next.title}</h2>
      {next.summary && <p className="mt-2 text-white/75">{next.summary}</p>}
    </section>
  )
}

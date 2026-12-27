'use client'

import { useEffect, useState } from 'react'
import { upcomingState, type UpcomingState } from '@/lib/upcoming-state'

interface Props {
  startsAt: string
  durationMin: number
}

function countdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const d = Math.floor(total / 86400)
  const h = Math.floor((total % 86400) / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return d > 0 ? `${d}d ${pad(h)}h ${pad(m)}m` : `${pad(h)}:${pad(m)}:${pad(s)}`
}

export function StartTime({ startsAt, durationMin }: Props) {
  const [now, setNow] = useState<number | null>(null)

  useEffect(() => {
    const tick = () => setNow(Date.now())
    const first = setTimeout(tick, 0)
    const id = setInterval(tick, 1000)
    return () => {
      clearTimeout(first)
      clearInterval(id)
    }
  }, [])

  const start = new Date(startsAt)
  const eastern = start.toLocaleString('en-US', {
    timeZone: 'America/New_York',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  })

  const state: UpcomingState | null =
    now === null ? null : upcomingState(startsAt, durationMin, now)
  const local =
    now === null
      ? null
      : start.toLocaleString(undefined, {
          weekday: 'short',
          hour: 'numeric',
          minute: '2-digit',
          timeZoneName: 'short',
        })

  return (
    <div className="border-t-[3px] border-[#f5a623] pt-4">
      <p className="text-[17px] max-sm:text-[16px] font-bold text-[#f5a623]">
        {state === 'live' ? 'Live now' : state === 'ended' ? 'Aired' : 'Upcoming'}
      </p>
      <p className="mt-1 text-[22px] max-sm:text-[18px] font-extrabold leading-tight tracking-[-0.03em] text-white">{eastern}</p>
      {local ? <p className="mt-1 text-[16px] text-white/75">Your time: {local}</p> : null}
      {state === 'upcoming' && now !== null ? (
        <p className="mt-3 whitespace-nowrap text-[44px] max-sm:text-[32px] font-extrabold leading-none tracking-[-0.05em] text-white tabular-nums">
          {countdown(start.getTime() - now)}
        </p>
      ) : null}
      {state === 'ended' ? (
        <p className="mt-3 text-[16px] leading-relaxed text-white/80">
          The replay goes up on YouTube. This page will link to it.
        </p>
      ) : null}
    </div>
  )
}

'use client'

import { useId, useMemo } from 'react'
import type { TalkShape } from '@/lib/voices'

const ICONS = {
  play: 'M8 5v14a1 1 0 0 0 1.5.9l11-7a1 1 0 0 0 0-1.8l-11-7A1 1 0 0 0 8 5z',
  pause: 'M7 4.5h3.6v15H7zM13.4 4.5H17v15h-3.6z',
  find: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16.5 16.5L21 21',
  back: 'M5.5 8.5A8.3 8.3 0 1 1 3.7 13M5 4v5h5',
  ahead: 'M18.5 8.5A8.3 8.3 0 1 0 20.3 13M19 4v5h-5',
  close: 'M6 6l12 12M18 6L6 18',
}

export function Icon({ name, className = 'h-8 w-8' }: { name: keyof typeof ICONS; className?: string }) {
  const solid = name === 'play' || name === 'pause'
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`${className} ${solid ? 'fill-current' : 'fill-none stroke-current stroke-[1.9] [stroke-linecap:round] [stroke-linejoin:round]'}`}
    >
      <path d={ICONS[name]} />
    </svg>
  )
}

export function Spinner({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <span
      className={`${className} animate-spin rounded-full border-[3px] border-current/25 border-t-current motion-reduce:[animation-duration:4s]`}
    />
  )
}

/** One path for all the bars, so a page full of these stays light. */
function bars(sizes: string, side: 'up' | 'down' | 'both'): string {
  return [...sizes]
    .map((c, i) => {
      const n = parseInt(c, 36) / 35
      if (side === 'both') {
        const tall = 6 + n * 90
        return `M${i + 0.17} ${50 - tall / 2}h.66v${tall}h-.66z`
      }
      const tall = n * 46
      if (tall < 1) return ''
      return side === 'up' ? `M${i + 0.17} ${49 - tall}h.66v${tall}h-.66z` : `M${i + 0.17} 51h.66v${tall}h-.66z`
    })
    .join('')
}

interface ShapeProps {
  shape: TalkShape
  /** How far in, 0 to 1. */
  done: number
  /** Where chapters begin, 0 to 1. */
  cuts?: number[]
  className?: string
}

/** The talk drawn from its own words: tall where a lot is said. Zaal above the line, the guest below. */
export function Shape({ shape, done, cuts = [], className = '' }: ShapeProps) {
  const id = useId()
  const size = shape.guest.length
  const { up, down } = useMemo(
    () =>
      shape.host
        ? { up: bars(shape.host, 'up'), down: bars(shape.guest, 'down') }
        : { up: bars(shape.guest, 'both'), down: '' },
    [shape]
  )
  const wide = Math.max(0, Math.min(1, done))
  if (!size) {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 100 100" preserveAspectRatio="none">
        <rect y="42" width="100" height="16" className="fill-[#33455f]" />
        <rect y="42" width={wide * 100} height="16" className="fill-[#f5a623]" />
      </svg>
    )
  }
  return (
    <svg aria-hidden="true" className={className} viewBox={`0 0 ${size} 100`} preserveAspectRatio="none">
      <clipPath id={id}>
        <rect width={wide * size} height="100" />
      </clipPath>
      <path d={up} className={shape.host ? 'fill-[#7d5f2c]' : 'fill-[#465a78]'} />
      <path d={down} className="fill-[#566a88]" />
      <g clipPath={`url(#${id})`}>
        <path d={up} className="fill-[#f5a623]" />
        <path d={down} className="fill-white" />
      </g>
      {cuts.map((cut) => (
        <rect key={cut} x={cut * size - 0.12} width="0.24" height="100" className="fill-white/40" />
      ))}
    </svg>
  )
}

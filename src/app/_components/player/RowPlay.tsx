'use client'

import Link from 'next/link'
import { pause, play, useListen } from '@/lib/listen'
import type { RowData } from '@/lib/play-data'
import { Icon, Shape, Spinner } from './parts'

/** The shape of one talk. It fills as the episode plays. */
export function RowShape({ slug, shape }: { slug: string; shape: RowData['shape'] }) {
  const done = useListen((s) => (s.track?.slug === slug && s.length > 0 ? Math.round((s.sec / s.length) * 200) / 200 : 0))
  return <Shape shape={shape} done={done} className="h-14 w-full" />
}

/** Plays the sound right here. Without sound it opens the episode, where the video is. */
export function RowPlay({ slug, track, guest, href }: { slug: string; track: RowData['track']; guest: string; href: string }) {
  const status = useListen((s) => (s.track?.slug === slug ? s.status : 'idle'))
  const round = 'grid h-[52px] w-[52px] shrink-0 cursor-pointer place-items-center rounded-full transition motion-reduce:transition-none'
  if (!track) {
    return (
      <Link href={href} aria-label={`Watch the episode with ${guest}`} className={`${round} border-2 border-white/35 text-white hover:border-[#f5a623] hover:text-[#f5a623]`}>
        <Icon name="play" className="h-6 w-6" />
      </Link>
    )
  }
  const busy = status === 'on' || status === 'getting'
  return (
    <button
      type="button"
      aria-label={busy ? `Pause ${guest}` : `Play the episode with ${guest}`}
      onClick={() => (busy ? pause() : play(track))}
      className={`${round} bg-[#f5a623] text-[#0a1628] hover:brightness-110`}
    >
      {status === 'getting' ? <Spinner className="h-6 w-6" /> : <Icon name={status === 'on' ? 'pause' : 'play'} className="h-7 w-7" />}
    </button>
  )
}

'use client'

import Image from 'next/image'
import Link from 'next/link'
import { clock } from '@/lib/clock'
import { pause, play, resume, seek, stop, useListen } from '@/lib/listen'
import { Icon, Shape, Spinner } from './parts'

const KEY = 'relative grid h-12 w-11 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-white/10'

/** The small player. It stays while people look around the site, and steps aside for the big one. */
export function Dock() {
  const track = useListen((s) => s.track)
  const sec = useListen((s) => s.sec)
  const length = useListen((s) => s.length)
  const status = useListen((s) => s.status)
  const hidden = useListen((s) => s.bigInView)
  if (!track) return null

  function press() {
    if (!track) return
    if (status === 'on' || status === 'getting') pause()
    else if (status === 'failed') play(track, sec)
    else resume()
  }

  return (
    <>
      {/* Room at the end of the page, so nothing hides behind the player. */}
      <div aria-hidden="true" className="h-[104px]" />
      <section
        aria-label="Now playing"
        hidden={hidden}
        className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[1000px] bg-[#16243a] px-3 pb-[calc(8px+env(safe-area-inset-bottom))] pt-1.5 text-white shadow-[0_-10px_40px_rgba(0,0,0,0.45)] sm:bottom-4 sm:w-[calc(100%-40px)] sm:rounded-2xl sm:px-4 sm:pb-2"
      >
        <div className="relative h-[26px]">
          <Shape shape={track.shape} done={sec / Math.max(1, length)} className="h-full w-full" />
          <input
            type="range"
            min={0}
            max={Math.max(1, Math.floor(length))}
            value={Math.min(Math.floor(sec), Math.floor(length))}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label="Move through the talk"
            aria-valuetext={`${clock(sec)} of ${clock(length)}`}
            className="absolute inset-0 m-0 h-full w-full cursor-pointer touch-pan-y opacity-0"
          />
        </div>
        <div className="mt-1 flex items-center gap-1 sm:gap-2">
          <Link href={track.href} className="mr-auto flex min-w-0 items-center gap-3 hover:text-[#f5a623]">
            <Image src={track.cover} alt="" width={96} height={96} className="h-[50px] w-[50px] shrink-0 rounded-lg object-cover max-[359px]:hidden" />
            <span className="min-w-0">
              <b className="block truncate text-[16px] font-extrabold leading-tight">{track.guest}</b>
              <span className="block truncate text-[14px] tabular-nums text-white/75">
                {status === 'failed' ? 'The sound is not loading' : `${clock(sec)} / ${clock(length)}`}
              </span>
            </span>
          </Link>
          <button type="button" className={KEY} aria-label="Back 15 seconds" onClick={() => seek(sec - 15)}>
            <Icon name="back" />
            <small className="absolute pt-[3px] text-[11px] font-bold">15</small>
          </button>
          <button
            type="button"
            aria-label={status === 'on' ? 'Pause' : status === 'getting' ? 'Stop starting' : 'Play'}
            onClick={press}
            className="grid h-[52px] w-[52px] shrink-0 cursor-pointer place-items-center rounded-full bg-[#f5a623] text-[#0a1628] hover:brightness-110"
          >
            {status === 'getting' ? <Spinner className="h-6 w-6" /> : <Icon name={status === 'on' ? 'pause' : 'play'} className="h-7 w-7" />}
          </button>
          <button type="button" className={KEY} aria-label="Forward 15 seconds" onClick={() => seek(sec + 15)}>
            <Icon name="ahead" />
            <small className="absolute pt-[3px] text-[11px] font-bold">15</small>
          </button>
          <button type="button" className={KEY} aria-label="Close the player" onClick={stop}>
            <Icon name="close" className="h-6 w-6" />
          </button>
        </div>
      </section>
    </>
  )
}

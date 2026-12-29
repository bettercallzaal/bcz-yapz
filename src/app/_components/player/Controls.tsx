'use client'

import type { KeyboardEvent } from 'react'
import { clock } from '@/lib/clock'
import { nextRate } from '@/lib/listen'
import type { PlayData } from '@/lib/play-data'
import { Icon, Shape, Spinner } from './parts'
import type { EpisodeControls } from './useEpisode'

const KEY = 'relative grid h-[52px] w-[52px] cursor-pointer place-items-center rounded-full font-bold hover:bg-[#16243a]'

interface ControlsProps {
  data: PlayData
  controls: EpisodeControls
  onFind?: () => void
  onChapters?: () => void
}

/** The shape of the talk, and the buttons. */
export function Controls({ data, controls, onFind, onChapters }: ControlsProps) {
  const { sec, length, status, rate, seek, toggle, setRate, mode, change, chapter, video } = controls
  const total = Math.max(1, length)
  const part = data.chapters[chapter]
  const playable = Boolean(data.track || data.video)

  function step(e: KeyboardEvent) {
    const by = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 60, PageDown: -60 }[e.key]
    if (!by) return
    e.preventDefault()
    seek(sec + by)
  }

  return (
    <>
      {playable ? null : (
        <p className="mt-4 text-[17px] text-white/85">
          {data.watchUrl ? (
            <a href={data.watchUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center rounded-full bg-[#f5a623] px-6 font-extrabold text-[#0a1628]">
              Watch on YouTube
            </a>
          ) : (
            'This one is not posted yet.'
          )}
        </p>
      )}
      <div hidden={!playable}>
        <div className="relative mt-2 h-[72px] [@media(max-height:640px)]:h-14 rounded-md has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-[#f5a623] sm:h-[88px]">
          <Shape shape={data.shape} done={sec / total} cuts={data.chapters.slice(1).map((c) => c.sec / total)} className="h-full w-full" />
          <input
            type="range"
            className="absolute inset-0 m-0 h-full w-full cursor-pointer touch-pan-y opacity-0"
            min={0}
            max={Math.floor(total)}
            value={Math.min(Math.floor(sec), Math.floor(total))}
            onChange={(e) => seek(Number(e.target.value))}
            onKeyDown={step}
            aria-label="Move through the talk"
            aria-valuetext={`${clock(sec)} of ${clock(length)}${part ? `, ${part.title}` : ''}`}
          />
        </div>
        <div className="mt-1.5 flex min-h-8 items-center justify-between gap-4 text-[15px] font-semibold tabular-nums text-white/75">
          <span>{clock(sec)}</span>
          {part && onChapters ? (
            <button type="button" onClick={onChapters} className="min-h-11 min-w-0 cursor-pointer truncate text-white hover:text-[#f5a623]">
              {part.title}
            </button>
          ) : null}
          <span>{clock(length)}</span>
        </div>

        <div className="mx-auto mt-1 flex max-w-[420px] items-center justify-between lg:mx-0">
          <button type="button" className={KEY} onClick={() => setRate(nextRate(rate))} aria-label={`Speed, ${rate} times. Change it`}>
            {rate}x
          </button>
          <button type="button" className={KEY} aria-label="Back 15 seconds" onClick={() => seek(sec - 15)}>
            <Icon name="back" className="h-9 w-9" />
            <small className="absolute pt-[3px] text-[12px]">15</small>
          </button>
          <button
            type="button"
            className="grid h-[72px] w-[72px] cursor-pointer place-items-center rounded-full bg-[#f5a623] text-[#0a1628] transition hover:brightness-110 active:scale-95 motion-reduce:transition-none"
            aria-label={status === 'on' ? 'Pause' : status === 'getting' ? 'Stop starting' : 'Play'}
            onClick={toggle}
          >
            {status === 'getting' ? <Spinner /> : <Icon name={status === 'on' ? 'pause' : 'play'} className="h-9 w-9" />}
          </button>
          <button type="button" className={KEY} aria-label="Forward 15 seconds" onClick={() => seek(sec + 15)}>
            <Icon name="ahead" className="h-9 w-9" />
            <small className="absolute pt-[3px] text-[12px]">15</small>
          </button>
          {onFind && data.lines.length > 0 ? (
            <button type="button" className={KEY} aria-label="Find a word in this talk" onClick={onFind}>
              <Icon name="find" />
            </button>
          ) : (
            <span className="w-[52px]" />
          )}
        </div>
      </div>

      {status === 'failed' ? (
        <p role="status" className="mt-3 text-[16px] text-white/90">
          The sound is not loading.{' '}
          {data.video ? (
            <button type="button" onClick={() => change('watch')} className="min-h-11 cursor-pointer font-bold text-[#f5a623]">
              Watch the video
            </button>
          ) : null}
        </p>
      ) : null}
      {mode === 'watch' && video.refused ? (
        <p role="status" className="mt-3 text-[16px] font-semibold text-white/90 max-lg:text-center">
          Tap the video to start it.
        </p>
      ) : null}
      {mode === 'watch' && video.silent && data.video ? (
        <p role="status" className="mt-3 text-[16px] text-white/90">
          The video is not loading.{' '}
          <a href={data.video.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-bold text-[#f5a623]">
            Watch on YouTube
          </a>
        </p>
      ) : null}
      {!data.track && data.video && !video.silent && !video.refused ? (
        <p className="mt-3 text-[15px] text-white/70 max-lg:text-center"><span className="sm:hidden">Plays as a video, no sound-only yet.</span><span className="max-sm:hidden">This one plays as a video. It has no sound-only version yet.</span></p>
      ) : null}
    </>
  )
}

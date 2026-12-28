'use client'

import { useCallback, useEffect, useRef, type ReactNode } from 'react'
import { clock } from '@/lib/clock'
import type { PlayData } from '@/lib/play-data'
import { Hero } from './Hero'
import { Transcript } from './Transcript'
import { useEpisode } from './useEpisode'

function glide(el: HTMLElement | null) {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })
}

/** The episode page: the player, then the notes beside the chapters, then every word. */
export function EpisodePlayer({ data, notes, more }: { data: PlayData; notes: ReactNode; more: ReactNode }) {
  const controls = useEpisode(data)
  const { seek, chapter, begun, sec, length, line } = controls
  const chapterList = useRef<HTMLElement>(null)
  const searchBox = useRef<HTMLInputElement>(null)
  const end = data.video?.end ?? Infinity

  // The transcript is long and rarely changes, so what it is given must not change either.
  const latest = useRef(seek)
  useEffect(() => {
    latest.current = seek
  })
  const seekTo = useCallback((to: number) => latest.current(to), [])

  return (
    <>
      <Hero
        data={data}
        controls={controls}
        onChapters={() => glide(chapterList.current)}
        onFind={() => {
          searchBox.current?.focus({ preventScroll: true })
          glide(document.getElementById('words'))
        }}
      />
      <div className="mx-auto grid max-w-[1280px] gap-x-14 gap-y-9 px-5 py-9 text-white sm:py-12 lg:grid-cols-[7fr_5fr]">
        <div className="min-w-0">{notes}</div>
        <div className="grid min-w-0 content-start gap-8">
          {data.chapters.length > 0 ? (
            <section ref={chapterList} aria-labelledby="chapters-title" className="scroll-mt-4">
              <h2 id="chapters-title" className="text-[24px] font-extrabold tracking-[-0.035em]">Chapters</h2>
              <ol className="mt-2">
                {data.chapters.map((c, i) => {
                  const to = data.chapters[i + 1]?.sec ?? length
                  const on = begun && i === chapter
                  const done = begun ? Math.max(0, Math.min(1, (sec - c.sec) / Math.max(1, to - c.sec))) : 0
                  return (
                    <li key={c.sec} className="relative border-b border-white/12">
                      <button
                        type="button"
                        disabled={c.sec >= end}
                        aria-current={on ? 'true' : undefined}
                        onClick={() => seek(c.sec)}
                        className="grid min-h-[54px] w-full cursor-pointer grid-cols-[62px_1fr] items-center gap-2 py-2.5 text-left text-[17px] font-semibold leading-snug hover:text-[#f5a623] aria-[current]:text-[#f5a623] disabled:cursor-default disabled:text-white/60"
                      >
                        <time className="text-[15px] tabular-nums text-white/70">{clock(c.sec)}</time>
                        {c.title}
                      </button>
                      <svg aria-hidden="true" width="100%" height="2" className="absolute bottom-[-1px]">
                        <rect width={`${done * 100}%`} height="2" className="fill-[#f5a623]" />
                      </svg>
                    </li>
                  )
                })}
              </ol>
            </section>
          ) : null}
          {more}
        </div>
      </div>
      <Transcript lines={data.lines} checked={data.checked} guest={data.guest} now={line} end={end} onSeek={seekTo} searchBox={searchBox} />
    </>
  )
}

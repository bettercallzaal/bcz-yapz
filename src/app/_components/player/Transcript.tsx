'use client'

import { memo, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { clock } from '@/lib/clock'
import { findInTalk } from '@/lib/talk'
import { talkTurns, type TalkTurn, type VoiceLine } from '@/lib/voices'

interface WordsProps {
  turns: TalkTurn[]
  guest: string
  /** Which line is being said, counted through the whole talk. -1 before it starts. */
  now: number
  end: number
  onSeek: (sec: number) => void
}

const Words = memo(function Words({ turns, guest, now, end, onSeek }: WordsProps) {
  const firsts = useMemo(() => {
    const list: number[] = []
    let count = 0
    for (const { group } of turns) {
      list.push(count)
      count += group.length
    }
    return list
  }, [turns])

  return turns.map(({ who, group }, g) => {
    const start = group[0].startSec
    const name = who && who !== turns[g - 1]?.who ? (who === 'host' ? 'Zaal' : guest) : null
    return (
      <div key={group[0].anchor} className="pb-4">
        <div className="flex items-center gap-3 text-[15px] font-semibold">
          {start < end ? (
            <button type="button" aria-label={`Play from ${clock(start)}`} onClick={() => onSeek(start)} className="min-h-11 min-w-12 cursor-pointer text-left tabular-nums text-[#f5a623]">
              {clock(start)}
            </button>
          ) : (
            <small className="flex min-h-11 items-center text-[15px] text-white/70">{clock(start)}</small>
          )}
          {name ? <b className="text-[17px] font-extrabold">{name}</b> : null}
        </div>
        <p className="max-w-[40em] text-pretty text-[18px] font-medium leading-[1.5] sm:text-[21px]">
          {group.map((line, i) => {
            const n = firsts[g] + i
            const heard = now < 0 ? 'text-white/90' : n === now ? 'text-[#f5a623]' : n < now ? 'text-white/65' : 'text-white/90'
            const live = line.startSec < end
            return (
              <span
                key={line.anchor}
                id={line.anchor}
                data-live={n === now || undefined}
                className={`scroll-mt-24 transition-colors duration-300 motion-reduce:transition-none ${live ? 'cursor-pointer [@media(hover:hover)]:hover:text-[#f5a623]' : ''} ${heard}`}
                onClick={live ? () => !String(getSelection()) && onSeek(line.startSec) : undefined}
              >
                {line.text}{' '}
              </span>
            )
          })}
        </p>
      </div>
    )
  })
})

interface TranscriptProps {
  lines: VoiceLine[]
  checked: boolean
  guest: string
  now: number
  /** The transcript can run on after the video stops. */
  end: number
  onSeek: (sec: number) => void
  searchBox: RefObject<HTMLInputElement | null>
}

/** Every word, following along inside its own window so the page never moves by itself. */
export function Transcript({ lines, checked, guest, now, end, onSeek, searchBox }: TranscriptProps) {
  const scroll = useRef<HTMLDivElement>(null)
  const [follow, setFollow] = useState(true)
  const [query, setQuery] = useState('')
  const turns = useMemo(() => talkTurns(lines, end), [lines, end])
  const finding = query.trim().length > 1
  const hits = useMemo(
    () =>
      findInTalk(
        turns.map((t) => t.group),
        query
      ).filter((hit) => hit.sec < end),
    [turns, query, end]
  )

  // Keep the line being said about a third of the way down.
  useEffect(() => {
    const area = scroll.current
    if (!area || !follow || finding || now < 0) return
    const line = area.querySelector('[data-live]')
    if (!line) return
    const by = line.getBoundingClientRect().top - area.getBoundingClientRect().top - area.clientHeight * 0.3
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    area.scrollTo({ top: area.scrollTop + by, behavior: calm || Math.abs(by) > area.clientHeight ? 'auto' : 'smooth' })
  }, [now, follow, finding])

  function go(sec: number) {
    setFollow(true)
    setQuery('')
    onSeek(sec)
  }
  const leave = () => {
    if (now >= 0 && !finding) setFollow(false)
  }

  return (
    <section id="words" aria-labelledby="words-title" className="mx-auto max-w-[1280px] scroll-mt-4 px-5 pt-4 text-white">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <h2 id="words-title" className="text-[24px] font-extrabold tracking-[-0.035em] sm:text-[38px]">Every word</h2>
        {lines.length > 0 ? (
          <input
            ref={searchBox}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Find a word in this talk"
            placeholder="Find a word in this talk"
            autoComplete="off"
            className="h-[52px] w-full rounded-xl border border-white/15 bg-[#16243a] px-[18px] text-[16px] font-medium placeholder:text-white/65 focus:border-[#f5a623] focus:outline-none sm:w-[340px]"
          />
        ) : null}
      </div>
      {lines.length > 0 && !checked ? (
        <p className="mt-2 text-[16px] text-white/75">This transcript is automatic and may have mistakes.</p>
      ) : null}
      {lines.length === 0 ? (
        <p className="mt-3 max-w-[34em] text-[17px] leading-relaxed text-white/85">
          The words are not here yet. Once they are, you can read along and find any word in this talk.
        </p>
      ) : (
        <div className="relative mt-4">
          <div
            ref={scroll}
            className="h-[min(70dvh,720px)] overflow-y-auto rounded-2xl bg-[#0e1c31] px-4 py-4 [scrollbar-color:#33455f_transparent] [scrollbar-width:thin] sm:px-8 sm:py-6"
            tabIndex={0}
            role="region"
            aria-label={finding ? 'Places it is said' : 'Transcript'}
            onWheel={leave}
            onTouchMove={leave}
            onKeyDown={(e) => /Arrow(Up|Down)|Page|Home|End/.test(e.key) && leave()}
          >
            {finding ? (
              <>
                <p className="pb-2.5 text-[16px] text-white/75" role="status">
                  {hits.length > 0 ? `Said in ${hits.length} ${hits.length === 1 ? 'place' : 'places'}` : 'Nobody says that in this talk.'}
                </p>
                {hits.map((hit) => (
                  <button
                    key={hit.sec}
                    type="button"
                    className="grid min-h-[52px] w-full cursor-pointer grid-cols-[62px_1fr] gap-2 border-t border-white/15 py-3 text-left text-[17px] leading-snug"
                    onClick={() => go(hit.sec)}
                  >
                    <time className="font-semibold tabular-nums text-[#f5a623]">{clock(hit.sec)}</time>
                    <span>
                      {hit.before}
                      <mark className="rounded-[3px] bg-[#f5a623] px-0.5 text-[#0a1628]">{hit.match}</mark>
                      {hit.after}
                    </span>
                  </button>
                ))}
              </>
            ) : (
              <Words turns={turns} guest={guest} now={now} end={end} onSeek={go} />
            )}
          </div>
          {!follow && !finding ? (
            <button
              type="button"
              className="absolute bottom-4 left-1/2 min-h-12 -translate-x-1/2 cursor-pointer whitespace-nowrap rounded-full bg-white px-5 font-bold text-[#0a1628] shadow-xl"
              onClick={() => setFollow(true)}
            >
              Back to now
            </button>
          ) : null}
        </div>
      )}
    </section>
  )
}

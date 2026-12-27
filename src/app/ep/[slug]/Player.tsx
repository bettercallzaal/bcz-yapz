'use client'

import { memo, useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import Image from 'next/image'
import { findInTalk, indexAt, type TalkGroup } from '@/lib/talk'

const YOUTUBE = 'https://www.youtube-nocookie.com'
const RATES = [1, 1.25, 1.5, 2]
/** How long the video has to answer before the page offers YouTube instead. */
const PATIENCE = 9000

type Status = 'idle' | 'getting' | 'on' | 'paused'

export interface TalkChapter {
  sec: number
  title: string
}

interface PlayerProps {
  videoId: string
  videoUrl: string
  guest: string
  title: ReactNode
  /** Shown until the video starts. */
  cover: string
  chapters: TalkChapter[]
  talk: TalkGroup[]
  /** Best known length, used until the video says. */
  lengthSec: number
  /** Set when the transcript runs on after the video stops. */
  videoEnd: number | null
}

const NOW = 'flex min-h-11 w-full items-center justify-between gap-3.5 text-left font-semibold leading-tight'
const KEY =
  'grid h-[54px] min-w-[54px] cursor-pointer place-items-center rounded-full font-bold hover:bg-[#16243a]'

function clock(sec: number): string {
  const whole = Math.max(0, Math.floor(sec))
  const h = Math.floor(whole / 3600)
  const m = Math.floor((whole % 3600) / 60)
  const rest = String(whole % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${rest}` : `${m}:${rest}`
}

const ICONS = {
  play: 'M8 5v14a1 1 0 0 0 1.5.9l11-7a1 1 0 0 0 0-1.8l-11-7A1 1 0 0 0 8 5z',
  pause: 'M7 4.5h3.6v15H7zM13.4 4.5H17v15h-3.6z',
  find: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16.5 16.5L21 21',
  back: 'M5.5 8.5A8.3 8.3 0 1 1 3.7 13M5 4v5h5',
  ahead: 'M18.5 8.5A8.3 8.3 0 1 0 20.3 13M19 4v5h-5',
}

function Icon({ name }: { name: keyof typeof ICONS }) {
  const solid = name === 'play' || name === 'pause'
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={solid ? 'h-8 w-8 fill-current' : 'col-start-1 row-start-1 h-[32px] w-[32px] fill-none stroke-current stroke-[1.9] [stroke-linecap:round] [stroke-linejoin:round]'}>
      <path d={ICONS[name]} />
    </svg>
  )
}

interface WordsProps {
  talk: TalkGroup[]
  /** Which line is being said, counted through the whole talk. -1 before it starts. */
  now: number
  end: number
  onSeek: (sec: number) => void
}

const Words = memo(function Words({ talk, now, end, onSeek }: WordsProps) {
  const firsts = useMemo(() => {
    const list: number[] = []
    let count = 0
    for (const group of talk) {
      list.push(count)
      count += group.length
    }
    return list
  }, [talk])

  return talk.map((group, g) => {
    const start = group[0].startSec
    return (
      <div key={group[0].anchor} className="pb-[18px] md:pb-[22px]">
        {start < end ? (
          <button
            type="button"
            aria-label={`Play from ${clock(start)}`}
            onClick={() => onSeek(start)}
            className="min-h-11 min-w-14 cursor-pointer text-left text-[15px] font-semibold tabular-nums text-[#f5a623]"
          >
            {clock(start)}
          </button>
        ) : (
          <small className="flex min-h-11 items-center text-[15px] font-semibold text-white/70">{clock(start)}</small>
        )}
        <p className="text-pretty text-[23px] max-sm:text-[18px] font-semibold leading-[1.34] tracking-[-0.018em] md:text-[24px] lg:text-[29px] lg:leading-[1.3]">
          {group.map((line, i) => {
            const n = firsts[g] + i
            const heard = now < 0 ? 'text-white/90' : n === now ? 'text-white' : n < now ? 'text-white/75' : 'text-white/55'
            return (
              <span
                key={line.anchor}
                id={line.anchor}
                data-live={n === now || undefined}
                className={`scroll-mt-20 transition-colors duration-300 motion-reduce:transition-none ${line.startSec < end ? 'cursor-pointer [@media(hover:hover)]:hover:text-[#f5a623]' : ''} ${heard}`}
                onClick={line.startSec < end ? () => !String(getSelection()) && onSeek(line.startSec) : undefined}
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

/** The talk itself: the video, its chapters, and every word following along. */
export function Player({ videoId, videoUrl, guest, title, cover, chapters, talk, lengthSec, videoEnd }: PlayerProps) {
  const frame = useRef<HTMLIFrameElement>(null)
  const scroll = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDialogElement>(null)
  const box = useRef<HTMLInputElement>(null)
  const finder = useRef<HTMLButtonElement>(null)
  // What the video last told us. Kept out of state: it changes far more often than the page needs to.
  const video = useRef({ answered: false, begun: false, seen: 0, rate: 1, target: null as number | null, status: 'idle' as Status, pending: null as number | null })

  const [sec, setSec] = useState(0)
  const [length, setLength] = useState(lengthSec)
  const [status, setStatusState] = useState<Status>('idle')
  const [rate, setRate] = useState(1)
  const [silent, setSilent] = useState(false)
  const [follow, setFollow] = useState(true)
  const [query, setQuery] = useState<string | null>(null)
  const finding = query !== null

  const starts = useMemo(() => talk.flat().map((line) => line.startSec), [talk])
  const parts = chapters.length > 0 ? chapters : [{ sec: 0, title: 'The whole talk' }]
  const part = Math.max(0, indexAt(parts.map((c) => c.sec), sec))
  const now = status === 'idle' && sec === 0 ? -1 : indexAt(starts, sec)
  const hits = useMemo(
    () => findInTalk(talk, query ?? '').filter((hit) => videoEnd === null || hit.sec < videoEnd),
    [talk, query, videoEnd]
  )

  const setStatus = useCallback((next: Status) => {
    video.current.status = next
    setStatusState(next)
  }, [])

  const tell = useCallback((message: object) => {
    frame.current?.contentWindow?.postMessage(JSON.stringify({ id: 1, channel: 'widget', ...message }), YOUTUBE)
  }, [])
  const command = useCallback(
    (func: string, ...args: unknown[]) => tell({ event: 'command', func, args }),
    [tell]
  )

  const end = videoEnd ?? Infinity
  const seek = useCallback(
    (to: number) => {
      const target = Math.max(0, Math.min(to, end - 1))
      const v = video.current
      if (!v.begun) {
        // YouTube gets stuck if it is asked to jump before it has ever played. Play first; the jump follows.
        v.pending = target
        setSec(target)
        setFollow(true)
        command('playVideo')
        setStatus('getting')
        return
      }
      v.target = target
      v.pending = null
      v.seen = performance.now()
      setTimeout(() => {
        v.target = null
      }, 2500)
      setSec(target)
      setFollow(true)
      command('seekTo', target, true)
      command('playVideo')
      if (v.status !== 'on') setStatus('getting')
    },
    [command, end, setStatus]
  )

  useEffect(() => {
    const v = video.current

    function hear(message: MessageEvent) {
      if (message.origin !== YOUTUBE || message.source !== frame.current?.contentWindow) return
      let data: { event?: string; info?: unknown }
      try {
        data = JSON.parse(String(message.data))
      } catch {
        return
      }
      if (!v.answered) {
        v.answered = true
        setSilent(false)
        command('addEventListener', 'onStateChange')
      }
      const info = data.info
      if (data.event === 'onStateChange') heardState(info)
      if (typeof info !== 'object' || info === null) return
      const { duration, currentTime, playerState, playbackRate } = info as Record<string, unknown>
      if (typeof duration === 'number' && duration > 0) setLength(duration)
      if (typeof currentTime === 'number' && v.pending === null) {
        if (v.target === null || Math.abs(currentTime - v.target) < 3) {
          v.target = null
          v.seen = performance.now()
          setSec(currentTime)
        }
      }
      if (playerState !== undefined) heardState(playerState)
      if (typeof playbackRate === 'number') {
        v.rate = playbackRate
        setRate(playbackRate)
      }
    }

    function heardState(state: unknown) {
      if (state === 1) {
        v.begun = true
        // The first play starts at the line that was linked or tapped.
        if (v.pending !== null) seek(v.pending)
        setStatus('on')
      } else if (state === 3) setStatus('getting')
      else if (state === 0 || state === 2) setStatus('paused')
    }

    function openedAtLine() {
      const to = /^#t-(\d+)/.exec(window.location.hash)
      if (!to) return
      v.pending = Number(to[1])
      setSec(v.pending)
      setFollow(true)
    }

    const first = setTimeout(openedAtLine, 0)
    const knock = setInterval(() => (v.answered ? clearInterval(knock) : tell({ event: 'listening' })), 400)
    const late = setTimeout(() => setSilent(!v.answered), PATIENCE)
    const tick = setInterval(() => {
      if (v.status !== 'on' || v.target !== null || document.hidden) return
      const at = performance.now()
      const passed = ((at - v.seen) / 1000) * v.rate
      v.seen = at
      setSec((was) => was + passed)
    }, 250)
    window.addEventListener('message', hear)
    window.addEventListener('hashchange', openedAtLine)
    return () => {
      clearTimeout(first)
      clearTimeout(late)
      clearInterval(knock)
      clearInterval(tick)
      window.removeEventListener('message', hear)
      window.removeEventListener('hashchange', openedAtLine)
    }
  }, [command, seek, setStatus, tell])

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

  function press() {
    const v = video.current
    if (status === 'on' || status === 'getting') {
      command('pauseVideo')
      setStatus('paused')
    } else {
      command('playVideo')
      setStatus('getting')
      setTimeout(() => {
        if (v.answered || v.status !== 'getting') return
        setStatus('idle')
        setSilent(true)
      }, 6000)
    }
  }

  function faster() {
    const next = RATES[(RATES.indexOf(rate) + 1) % RATES.length]
    video.current.rate = next
    setRate(next)
    command('setPlaybackRate', next)
  }

  function step(e: KeyboardEvent) {
    const by = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 60, PageDown: -60 }[e.key]
    if (!by) return
    e.preventDefault()
    seek(sec + by)
  }

  function look(on: boolean) {
    setQuery(on ? '' : null)
    setFollow(true)
    // After the box is on the page, or the button is back in reach.
    requestAnimationFrame(() => (on ? box.current : finder.current)?.focus({ preventScroll: true }))
  }

  const leave = () => {
    if (now >= 0 && !finding) setFollow(false)
  }
  const place = `${clock(sec)} / ${clock(length)}`

  return (
    <div className="mx-auto grid h-[calc(100dvh-54px)] min-h-[620px] max-sm:min-h-[500px] max-w-[1280px] grid-rows-[auto_auto_auto_minmax(0,1fr)_auto] bg-[#0a1628] text-white md:min-h-[540px] md:grid-cols-[minmax(0,41.5%)_minmax(0,1fr)] md:grid-rows-[auto_auto_auto_auto_minmax(0,1fr)] md:gap-x-8 lg:gap-x-[52px] md:px-5">
      <header className="min-w-0 px-5 pb-3 pt-2 text-[15px] text-white/70 md:col-span-2 md:px-0 md:pb-3 md:pt-0 [&_h1]:text-[28px] [&_h1]:font-extrabold [&_h1]:leading-tight [&_h1]:tracking-[-0.04em] [&_h1]:text-white md:[&_h1]:text-[34px] lg:[&_h1]:text-[40px] [&_h1_span]:text-[#f5a623]">{title}</header>

      <div className="relative mx-auto aspect-video w-full max-w-[74dvh] overflow-hidden bg-black md:max-w-none md:col-start-1 md:rounded-2xl">
        <iframe
          ref={frame}
          id="bcz-yt-player"
          src={`${YOUTUBE}/embed/${videoId}?enablejsapi=1&playsinline=1&rel=0`}
          title={`BCZ YapZ with ${guest}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="h-full w-full"
        />
        {status === 'idle' ? (
          // Taps go through it to the video underneath.
          <Image
            src={cover}
            alt=""
            fill
            priority
            sizes="(max-width: 768px) 100vw, 530px"
            className="pointer-events-none object-cover"
          />
        ) : null}
      </div>

      <div className="px-5 pt-1 md:col-start-1 md:px-0">
        <div className="relative h-11 rounded-md has-focus-visible:outline-2 has-focus-visible:outline-[#f5a623]">
          <svg aria-hidden="true" width="100%" height="44">
            {parts.map((c, i) => {
              const to = parts[i + 1]?.sec ?? Math.max(length, c.sec + 1)
              const total = Math.max(length, to, 1)
              const done = Math.max(0, Math.min(1, (sec - c.sec) / (to - c.sec)))
              const wide = Math.max(0.3, ((to - c.sec) / total) * 100 - 0.5)
              const tall = i === part && parts.length > 1 ? 16 : 8
              const bar = { x: `${(c.sec / total) * 100}%`, y: 22 - tall / 2, height: tall, rx: 3 }
              return (
                <g key={c.sec}>
                  <rect {...bar} width={`${wide}%`} className="fill-[#33455f]" />
                  <rect {...bar} width={`${wide * done}%`} className="fill-[#f5a623]" />
                </g>
              )
            })}
          </svg>
          <input
            type="range"
            className="absolute inset-0 m-0 h-full w-full cursor-pointer touch-pan-y opacity-0"
            min={0}
            max={Math.max(1, Math.floor(length))}
            value={Math.min(Math.floor(sec), Math.floor(length))}
            onChange={(e) => seek(Number(e.target.value))}
            onKeyDown={step}
            aria-label="Move through the talk"
            aria-valuetext={`${clock(sec)} of ${clock(length)}, ${parts[part].title}`}
          />
        </div>
        {chapters.length > 0 ? (
          <button type="button" className={NOW} aria-haspopup="dialog" onClick={() => list.current?.showModal()}>
            <span className="line-clamp-2">{parts[part].title}</span>
            <span className="shrink-0 text-[15px] font-medium tabular-nums text-white/70">{place}</span>
          </button>
        ) : (
          <p className={NOW}>
            <span className="line-clamp-2">{parts[part].title}</span>
            <span className="shrink-0 text-[15px] font-medium tabular-nums text-white/70">{place}</span>
          </p>
        )}
        {silent ? (
          <p className="flex items-center justify-between gap-3 rounded-[14px] bg-[#22334d] px-3.5 text-[15px] [&_a]:py-2.5 [&_a]:font-semibold [&_a]:text-[#f5a623]" role="status">
            The video is not loading.
            <a href={videoUrl} target="_blank" rel="noopener noreferrer">
              Watch on YouTube
            </a>
          </p>
        ) : null}
      </div>

      <section className="relative flex min-h-0 flex-col overflow-hidden md:col-start-2 md:row-span-4 md:row-start-2" aria-label="The talk, in words">
        {finding ? (
          <div className="flex gap-2 px-5 pb-1 pt-1.5 md:pl-1 md:pr-6">
            <input
              ref={box}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && look(false)}
              aria-label="Find a word in this talk"
              placeholder="Find a word in this talk"
              autoComplete="off"
              className="h-12 min-w-0 flex-1 rounded-full bg-[#22334d] px-[18px] text-white placeholder:text-white/70"
            />
            <button type="button" onClick={() => look(false)} className="min-h-12 min-w-16 cursor-pointer font-semibold">
              Close
            </button>
          </div>
        ) : null}
        {talk.length > 0 ? (
          <div
            ref={scroll}
            className={`min-h-0 flex-1 overflow-y-auto px-5 pt-3.5 [mask-image:linear-gradient(transparent,#000_22px,#000_86%,transparent)] [scrollbar-color:#33455f_transparent] [scrollbar-width:thin] md:pl-1 md:pr-6 ${finding ? 'pb-10 max-sm:pb-6' : 'pb-[40dvh]'}`}
            tabIndex={0}
            role="region"
            aria-label={finding ? 'Places it is said' : 'Transcript'}
            onWheel={leave}
            onTouchMove={leave}
            onKeyDown={(e) => /Arrow(Up|Down)|Page|Home|End/.test(e.key) && leave()}
          >
            {finding ? (
              <>
                <p className="pb-2.5 pt-1 text-[15px] text-white/70" role="status">
                  {query.trim().length < 2
                    ? 'Type a name or a word, then tap a line to hear it.'
                    : hits.length > 0
                      ? `Said in ${hits.length} ${hits.length === 1 ? 'place' : 'places'}`
                      : 'Nobody says that in this talk.'}
                </p>
                {hits.map((hit) => (
                    <button
                      key={hit.sec}
                      type="button"
                      className="grid w-full cursor-pointer grid-cols-[58px_1fr] gap-2 text-left text-[17px] max-sm:text-[16px] border-t border-white/15 py-3 leading-snug"
                      onClick={() => {
                        look(false)
                        seek(hit.sec)
                      }}
                    >
                      <time className="text-[15px] font-semibold leading-6 tabular-nums text-[#f5a623]">{clock(hit.sec)}</time>
                      <span>
                        {hit.before}
                        <mark className="rounded-[3px] bg-[#f5a623] px-0.5 text-[#0a1628]">{hit.match}</mark>
                        {hit.after}
                      </span>
                    </button>
                  ))}
              </>
            ) : (
              <Words talk={talk} now={now} end={end} onSeek={seek} />
            )}
          </div>
        ) : (
          <p className="max-w-[34em] px-5 py-5 text-[17px] max-sm:text-[16px] text-white/90 md:px-1 md:py-1">
            <b className="mb-2 block text-[26px] max-sm:text-[19px] font-extrabold leading-tight tracking-[-0.03em] text-white">The words are not here yet.</b>
            You can watch the talk now. Once it is written out, you can read along and find any word in it.
          </p>
        )}
        {!follow && !finding ? (
          <button type="button" className="absolute bottom-3 left-1/2 min-h-[46px] -translate-x-1/2 cursor-pointer whitespace-nowrap rounded-full bg-white px-5 font-bold text-[#0a1628] shadow-xl" onClick={() => setFollow(true)}>
            Back to now
          </button>
        ) : null}
      </section>

      <div className="grid grid-cols-[1fr_1fr_72px_1fr_1fr] items-center justify-items-center px-3 pb-[calc(10px+env(safe-area-inset-bottom))] pt-2 md:col-start-1 md:row-start-4 md:px-0 md:py-1">
        <button type="button" className={KEY} onClick={faster} aria-label={`Speed, ${rate} times`}>
          {rate}x
        </button>
        <button type="button" className={KEY} aria-label="Back 15 seconds" onClick={() => seek(sec - 15)}>
          <Icon name="back" />
          <small className="col-start-1 row-start-1 pt-[3px] text-[11.5px]">15</small>
        </button>
        <button
          type="button"
          className="grid h-[66px] w-[66px] cursor-pointer place-items-center rounded-full bg-[#f5a623] text-[#0a1628] hover:brightness-110"
          aria-label={status === 'on' ? 'Pause' : status === 'getting' ? 'Stop starting' : 'Play'}
          onClick={press}
        >
          {status === 'getting' ? <span className="h-7 w-7 animate-spin rounded-full border-[3px] border-[#0a1628]/20 border-t-[#0a1628] motion-reduce:[animation-duration:4s]" /> : <Icon name={status === 'on' ? 'pause' : 'play'} />}
        </button>
        <button type="button" className={KEY} aria-label="Forward 15 seconds" onClick={() => seek(sec + 15)}>
          <Icon name="ahead" />
          <small className="col-start-1 row-start-1 pt-[3px] text-[11.5px]">15</small>
        </button>
        {talk.length > 0 ? (
          <button ref={finder} type="button" className={KEY} aria-label="Find a word in this talk" onClick={() => look(!finding)}>
            <Icon name="find" />
          </button>
        ) : null}
      </div>

      {chapters.length > 0 ? (
        <dialog
          ref={list}
          className="m-auto mb-0 max-h-[82dvh] w-full max-w-[560px] overflow-auto rounded-t-3xl bg-[#16243a] px-4 pb-5 pt-4 text-white backdrop:bg-black/70 md:mb-auto md:rounded-3xl"
          aria-label="Chapters"
          onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        >
          <h2 className="mb-1.5 text-[24px] max-sm:text-[18px] font-extrabold tracking-[-0.03em]">Chapters</h2>
          <ol>
            {chapters.map((c, i) => (
              <li key={c.sec}>
                <button
                  type="button"
                  disabled={c.sec >= end}
                  aria-current={i === part ? 'true' : undefined}
                  className="grid w-full cursor-pointer grid-cols-[58px_1fr] gap-2 text-left text-[17px] max-sm:text-[16px] min-h-[52px] items-center border-t border-white/10 py-2 font-semibold leading-snug aria-[current]:text-[#f5a623] disabled:cursor-default disabled:text-white/60"
                  onClick={() => {
                    list.current?.close()
                    seek(c.sec)
                  }}
                >
                  <time className="text-[15px] font-semibold leading-6 tabular-nums text-[#f5a623]">{clock(c.sec)}</time>
                  {c.title}
                </button>
              </li>
            ))}
          </ol>
          <button type="button" className="mt-3 min-h-[50px] w-full cursor-pointer rounded-full bg-[#22334d] font-bold" onClick={() => list.current?.close()}>
            Close
          </button>
        </dialog>
      ) : null}
    </div>
  )
}

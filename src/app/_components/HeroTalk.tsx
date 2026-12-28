'use client'

import { useEffect, useState, type ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { pause } from '@/lib/listen'
import type { OpeningQuote } from '@/lib/quotes'

/** One word lights up each beat. Then the quote stays for a while, to be read. */
const BEAT_MS = 170
const READ_BEATS = 24

function clock(sec: number) {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`
}

interface HeroTalkProps {
  quotes: OpeningQuote[]
  intro: ReactNode
  children: ReactNode
}

/** One guest at a time, saying something they really said. The words are the headline. */
export function HeroTalk({ quotes, intro, children }: HeroTalkProps) {
  const [{ at, beat }, setTurn] = useState({ at: 0, beat: 0 })
  const [playing, setPlaying] = useState(false)
  const [paused, setPaused] = useState(false)
  const [calm, setCalm] = useState(false)
  const now = quotes[at]

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setCalm(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  const still = calm || paused || playing || quotes.length === 0
  useEffect(() => {
    if (still) return
    const timer = setInterval(() => {
      if (document.hidden) return
      setTurn((turn) => {
        const last = quotes[turn.at].text.split(' ').length + READ_BEATS
        return turn.beat < last
          ? { ...turn, beat: turn.beat + 1 }
          : { at: (turn.at + 1) % quotes.length, beat: 0 }
      })
    }, BEAT_MS)
    return () => clearInterval(timer)
  }, [still, quotes])

  function show(n: number) {
    setPlaying(false)
    setTurn({ at: n, beat: 0 })
  }

  return (
    <div className="grid overflow-clip lg:min-h-[min(100dvh-48px,760px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,46.5vw)]">
      <div className="relative h-[min(92vw,46dvh)] min-h-[300px] max-sm:min-h-0 overflow-hidden bg-black after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-[130px] after:bg-linear-to-t after:from-[#0a1628e6] after:to-transparent sm:h-[60dvh] lg:order-2 lg:h-auto lg:min-h-0 lg:before:absolute lg:before:inset-y-0 lg:before:left-0 lg:before:z-[1] lg:before:w-[22%] lg:before:bg-linear-to-r lg:before:from-[#0a1628] lg:before:to-transparent">
        {quotes.map((q, i) => (
          <Image
            key={q.slug}
            src={`/calls/talk-${q.slug}.webp`}
            alt={i === at ? `${q.guest} on a video call with Zaal` : ''}
            width={640}
            height={720}
            loading="lazy"
            className={`absolute inset-0 h-full w-full object-cover object-[50%_45%] lg:object-[50%_28%] sm:max-lg:landscape:object-contain transition-[opacity,scale] motion-reduce:transition-none ${
              i === at ? 'scale-[1.06] opacity-100 duration-[700ms,9000ms]' : 'scale-100 opacity-0 duration-700'
            }`}
          />
        ))}
        {playing && now ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${now.videoId}?start=${now.sec}&autoplay=1&playsinline=1&rel=0`}
            title={`${now.guest} on BCZ YapZ, from ${clock(now.sec)}`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="absolute inset-x-0 top-0 z-[2] h-[calc(100%-62px)] w-full bg-black"
          />
        ) : null}
        {quotes.length > 1 ? (
          <div className="absolute inset-x-0 bottom-0 z-[3] flex gap-2.5 px-5 lg:pb-1.5 lg:pl-9 lg:pr-[max(20px,calc((100vw-1240px)/2))]">
            {quotes.map((q, i) => {
              const all = q.text.split(' ').length + READ_BEATS
              return (
                <button
                  key={q.slug}
                  type="button"
                  aria-pressed={i === at}
                  onClick={() => show(i)}
                  className="flex min-h-14 min-w-0 flex-1 cursor-pointer flex-col justify-start self-start text-left text-[15px] font-semibold leading-tight text-white/85 hover:text-white aria-pressed:text-white"
                >
                  <svg aria-hidden="true" width="100%" height="4" className="mb-2.5 shrink-0 rounded-full bg-white/30">
                    <rect width={i === at ? `${calm ? 100 : (beat / all) * 100}%` : 0} height="4" className="fill-[#f5a623]" />
                  </svg>
                  <span className="max-sm:sr-only">{q.guest}</span>
                </button>
              )
            })}
            <button
              type="button"
              aria-label={paused ? 'Play the quotes' : 'Pause the quotes'}
              onClick={() => setPaused(!paused)}
              className="grid min-h-14 w-11 cursor-pointer place-items-center text-white/85 hover:text-white motion-reduce:hidden"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
                <path d={paused ? 'M8 5v14l11-7z' : 'M7 5h4v14H7zM13 5h4v14h-4z'} />
              </svg>
            </button>
          </div>
        ) : null}
      </div>

      <div className="grid content-center gap-5 max-sm:gap-4 px-5 pb-8 max-sm:pb-5 pt-6 max-sm:pt-4 lg:gap-3.5 lg:py-4 lg:pl-[max(20px,calc((100vw-1240px)/2))] lg:pr-7">
        {intro}
        {now ? (
          <>
            {/* Every quote is laid out in the same place, so the page never jumps. */}
            <div className="grid items-center">
              {quotes.map((q, i) => (
                <blockquote
                  key={q.slug}
                  aria-hidden={i !== at}
                  className={`col-start-1 row-start-1 text-balance text-[clamp(31px,8.4vw,44px)] max-sm:text-[clamp(23px,7vw,27px)] sm:max-lg:text-[38px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-[1.05] tracking-[-0.04em] lg:text-[clamp(36px,3.35vw,56px)] ${i === at ? '' : 'invisible'}`}
                >
                  {q.text.split(' ').map((word, w) => (
                    <span
                      key={w}
                      className={`transition-colors duration-300 motion-reduce:text-white motion-reduce:transition-none ${i === at && w < beat ? 'text-white' : 'text-[#66748c]'}`}
                    >
                      {word}{' '}
                    </span>
                  ))}
                </blockquote>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <button
                type="button"
                onClick={() => {
                  pause()
                  setPlaying(!playing)
                }}
                className="inline-flex min-h-[54px] max-sm:min-h-12 cursor-pointer items-center gap-2 rounded-xl bg-[#f5a623] pl-[18px] pr-6 text-[17px] max-sm:text-[16px] font-extrabold text-[#0a1628] transition hover:brightness-110 active:scale-[0.98]"
              >
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
                  <path d={playing ? 'M6 6h12v12H6z' : 'M8 5v14l11-7z'} />
                </svg>
                {playing ? 'Close the video' : 'Play this bit'}
              </button>
              <Link href={now.href} className="text-[15px] leading-snug text-white/70 hover:text-[#f5a623]">
                <b className="block text-[18px] max-sm:text-[16px] font-bold text-white">{now.guest}</b>
                {now.org ? `${now.org}, ` : ''}
                {now.episode ? `episode ${now.episode}, ` : ''}
                {clock(now.sec)}
              </Link>
            </div>
          </>
        ) : null}
        {children}
      </div>
    </div>
  )
}

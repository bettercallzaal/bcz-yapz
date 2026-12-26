'use client'

import { useRef, useState, type KeyboardEvent } from 'react'
import Image from 'next/image'
import {
  ZABAL_RECORDINGS,
  ZABAL_RECORDINGS_URL,
  zabalVideoId,
  type ZabalRecording,
  type ZabalTrack,
} from '@/lib/zabal-gamez'
import { jakarta } from '../_fonts'
import s from './ZabalGamezList.module.css'

const TRACKS: ReadonlyArray<[ZabalTrack, string]> = [
  ['builder', 'Builders'],
  ['artist', 'Artists'],
  ['creator', 'Creators'],
]

/** The second newest has the strongest picture to open on. */
const FIRST = 1

const face = (r: ZabalRecording) => `/zabal-gamez/${zabalVideoId(r)}.webp`
const shortName = (name: string) => name.split(' (')[0]
/** Titles like "Duo Do" or "Kenny from POIDH" only repeat the name, so the line says more. */
const about = (r: ZabalRecording) => (r.guest ? r.title : r.line)

function day(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

/** The ZABAL Gamez workshops as a "choose your player" screen, then the full list. */
export function ZabalGamezList() {
  const [track, setTrack] = useState<ZabalTrack | null>(null)
  const [picked, setPicked] = useState<ZabalRecording>(ZABAL_RECORDINGS[FIRST])
  const grid = useRef<HTMLUListElement>(null)
  const shown = ZABAL_RECORDINGS.filter((r) => !track || r.track === track)

  function choose(next: ZabalTrack | null) {
    setTrack(next)
    if (next && picked.track !== next) {
      const first = ZABAL_RECORDINGS.find((r) => r.track === next)
      if (first) setPicked(first)
    }
  }

  function onKeyDown(e: KeyboardEvent, i: number) {
    if (!grid.current) return
    const columns = getComputedStyle(grid.current).gridTemplateColumns.split(' ').length
    const steps: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: columns,
      ArrowUp: -columns,
    }
    const next = shown[i + (steps[e.key] ?? NaN)]
    if (!next) return
    e.preventDefault()
    setPicked(next)
    grid.current.querySelectorAll('button')[shown.indexOf(next)]?.focus()
  }

  return (
    <div className={`${jakarta.variable} ${s.root}`}>
      <div className={s.game}>
        <div className={s.w}>
          <div className={s.top}>
            <Image src="/zabal-gamez/cabinet.webp" alt="ZABAL Gamez" width={578} height={546} />
            <div>
              <h2>Choose your player.</h2>
              <p>Season 1 workshops and talks. Pick a face, then watch.</p>
              <div className={s.chips} role="group" aria-label="Filter by track">
                <button type="button" aria-pressed={!track} onClick={() => choose(null)}>
                  All {ZABAL_RECORDINGS.length}
                </button>
                {TRACKS.map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={track === id}
                    onClick={() => choose(id)}
                  >
                    {label} {ZABAL_RECORDINGS.filter((r) => r.track === id).length}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className={s.play}>
            <div className={s.now} aria-live="polite">
              <span key={picked.url} className={`${s.oct} ${s.big} ${s.pop}`}>
                <Image src={face(picked)} alt="" width={440} height={440} unoptimized />
              </span>
              <div>
                <h3>{picked.presenter}</h3>
                <p className={s.org}>{picked.org}</p>
              </div>
              <p className={s.say}>{about(picked)}</p>
              <p className={s.tp}>{picked.topics.join(', ')}</p>
              <div className={s.act}>
                <a
                  className={s.btn}
                  href={picked.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Watch ${picked.presenter} on YouTube`}
                >
                  <svg viewBox="0 0 20 20" width="17" height="17" fill="currentColor" aria-hidden="true">
                    <path d="M5 3l12 7-12 7z" />
                  </svg>
                  Watch
                </a>
                <span className={s.when}>{day(picked.date)}</span>
              </div>
            </div>

            <ul className={s.grid} ref={grid}>
              {shown.map((r, i) => (
                <li key={r.url}>
                  <button
                    type="button"
                    aria-pressed={r === picked}
                    title={r.presenter}
                    onClick={() => setPicked(r)}
                    onKeyDown={(e) => onKeyDown(e, i)}
                  >
                    <span className={s.oct}>
                      <Image src={face(r)} alt="" width={220} height={220} unoptimized />
                    </span>
                    <b>{shortName(r.presenter)}</b>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <section className={s.list}>
        <div className={s.w}>
          <h2>Every session.</h2>
          <ul className={s.rows}>
            {shown.map((r) => (
              <li key={r.url}>
                <a href={r.url} target="_blank" rel="noopener noreferrer">
                  <span className={s.th}>
                    <Image
                      src={`https://i.ytimg.com/vi/${zabalVideoId(r)}/mqdefault.jpg`}
                      alt=""
                      width={320}
                      height={180}
                    />
                  </span>
                  <span>
                    <b>{r.presenter}</b>
                    {r.org ? <i>{r.org}</i> : null}
                  </span>
                  <span className={s.ab}>{about(r)}</span>
                  <span className={s.dt}>{day(r.date)}</span>
                  <span className={s.go}>Watch</span>
                </a>
              </li>
            ))}
          </ul>
          <p className={s.all}>
            These are the {ZABAL_RECORDINGS.length} with video.{' '}
            <a href={ZABAL_RECORDINGS_URL} target="_blank" rel="noopener noreferrer">
              See all recordings and transcripts
            </a>
          </p>
        </div>
      </section>
    </div>
  )
}

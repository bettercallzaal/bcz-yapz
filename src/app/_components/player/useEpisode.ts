'use client'

import { useCallback, useEffect, useState } from 'react'
import * as listen from '@/lib/listen'
import type { PlayData } from '@/lib/play-data'
import { indexAt } from '@/lib/talk'
import { useVideo } from './useVideo'

export type Mode = 'listen' | 'watch'

/** One set of controls for an episode, whether it is heard or watched. */
export function useEpisode(data: PlayData) {
  const { track, video: film, lines, chapters, lengthSec } = data
  const [mode, setMode] = useState<Mode>(track ? 'listen' : 'watch')
  /** Where the sound will begin, until it is playing. */
  const [from, setFrom] = useState(0)
  const mine = listen.useListen((s) => track !== null && s.track?.slug === track.slug)
  const soundSec = listen.useListen((s) => (mine ? s.sec : 0))
  const soundLength = listen.useListen((s) => (mine ? s.length : 0))
  const soundStatus = listen.useListen((s) => (mine ? s.status : 'idle'))
  const soundRate = listen.useListen((s) => s.rate)
  const video = useVideo({
    id: film?.id ?? null,
    end: film?.end ?? null,
    lengthSec,
    active: mode === 'watch',
  })
  const { place, start: startVideo } = video

  const sound = {
    sec: mine ? soundSec : from,
    length: soundLength || lengthSec,
    status: soundStatus,
    rate: soundRate,
    seek: (to: number) => {
      if (track) listen.play(track, to)
    },
    toggle: () => {
      if (!track) return
      if (mine && (soundStatus === 'on' || soundStatus === 'getting')) listen.pause()
      else if (mine && soundStatus !== 'failed') listen.resume()
      else listen.play(track, mine ? soundSec : from)
    },
    setRate: listen.setRate,
  }
  const engine = mode === 'listen' ? sound : video.engine

  // A link to a line opens there. Otherwise the sound carries on from last time.
  const slug = track?.slug
  useEffect(() => {
    const open = () => {
      const line = /^#t-(\d+)/.exec(window.location.hash)
      if (line) {
        setFrom(Number(line[1]))
        place(Number(line[1]))
      } else if (slug) setFrom(listen.heardTo(slug))
    }
    const first = setTimeout(open, 0)
    window.addEventListener('hashchange', open)
    return () => {
      clearTimeout(first)
      window.removeEventListener('hashchange', open)
    }
  }, [place, slug])

  // Pressing play on a video stops the sound from another episode.
  const watching = video.engine.status === 'on'
  useEffect(() => {
    if (watching) listen.pause()
  }, [watching])

  const change = useCallback(
    (next: Mode) => {
      if (next === mode) return
      const at = engine.sec
      const playing = engine.status === 'on'
      setMode(next)
      if (next === 'watch') {
        listen.pause()
        place(at)
        startVideo()
        return
      }
      setFrom(at)
      if (track && playing) listen.play(track, at)
      else if (mine) listen.seek(at)
    },
    [engine.sec, engine.status, mine, mode, place, startVideo, track]
  )

  const begun = engine.sec > 0 || engine.status !== 'idle'
  const line = indexAt(
    lines.map((l) => l.startSec),
    engine.sec
  )
  return {
    ...engine,
    mode,
    change,
    video,
    begun,
    mine,
    /** The line being said, counted through the talk. -1 before it starts. */
    line: begun ? line : -1,
    chapter: indexAt(
      chapters.map((c) => c.sec),
      engine.sec
    ),
  }
}

export type EpisodeControls = ReturnType<typeof useEpisode>

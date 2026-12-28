'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { PlayStatus } from '@/lib/listen'

const YOUTUBE = 'https://www.youtube-nocookie.com'
/** How long the video has to answer before the page offers YouTube instead. */
const PATIENCE = 9000
/** How long a video may sit unstarted before we say the browser wants a tap on it. */
const REFUSED = 5000

interface VideoOptions {
  id: string | null
  /** Set when the transcript runs on after the video stops. */
  end: number | null
  lengthSec: number
  /** The video is the one in use. While it is not, it is not on the page at all. */
  active: boolean
}

/** YouTube, steered from our own buttons. */
export function useVideo({ id, end: videoEnd, lengthSec, active }: VideoOptions) {
  const frame = useRef<HTMLIFrameElement>(null)
  // What the video last told us. Kept out of state: it changes far more often than the page needs to.
  const video = useRef({
    answered: false,
    begun: false,
    seen: 0,
    rate: 1,
    target: null as number | null,
    status: 'idle' as PlayStatus,
    pending: null as number | null,
    state: null as unknown,
    since: 0,
  })
  const [sec, setSec] = useState(0)
  const [length, setLength] = useState(lengthSec)
  const [status, setStatusState] = useState<PlayStatus>('idle')
  const [rate, setRateState] = useState(1)
  const [silent, setSilent] = useState(false)
  const [refused, setRefused] = useState(false)
  // YouTube is asked for nothing until the first press.
  const [wanted, setWanted] = useState(false)
  const [startAt, setStartAt] = useState(0)
  const here = Boolean(id) && active && wanted
  const end = videoEnd ?? Infinity

  const setStatus = useCallback((next: PlayStatus) => {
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

  const start = useCallback(() => {
    if (!frame.current) {
      // The video opens at the right second by itself, which is surer than a jump on the first play.
      const v = video.current
      setStartAt(Math.floor(v.pending ?? 0))
      v.target = v.pending
      v.pending = null
      setWanted(true)
    }
    video.current.since = performance.now()
    setRefused(false)
    command('playVideo')
    setStatus('getting')
  }, [command, setStatus])

  const seek = useCallback(
    (to: number) => {
      const target = Math.max(0, Math.min(to, end - 1))
      const v = video.current
      if (!v.begun) {
        // YouTube gets stuck if it is asked to jump before it has ever played. Play first; the jump follows.
        v.pending = target
        setSec(target)
        start()
        return
      }
      v.target = target
      v.pending = null
      v.seen = performance.now()
      setTimeout(() => {
        v.target = null
      }, 2500)
      setSec(target)
      command('seekTo', target, true)
      command('playVideo')
      if (v.status !== 'on') setStatus('getting')
    },
    [command, end, setStatus, start]
  )

  /** Where to begin on the first play, without starting it. */
  const place = useCallback((to: number) => {
    const v = video.current
    if (v.begun) return
    v.pending = to
    setSec(to)
  }, [])

  useEffect(() => {
    if (!here) return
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
        if (v.status === 'getting') command('playVideo')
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
        setRateState(playbackRate)
      }
    }

    function heardState(state: unknown) {
      if (state !== v.state) {
        v.state = state
        v.since = performance.now()
      }
      if (state === 1) setRefused(false)
      // YouTube's own captions are its guess at the words, over our picture. Off until the viewer asks for them.
      if (!v.begun) command('unloadModule', 'captions')
      if (state === 1) {
        if (!v.begun) {
          v.begun = true
          setTimeout(() => {
            v.target = null
          }, 4000)
        }
        // The first play starts at the line that was linked or tapped.
        if (v.pending !== null) seek(v.pending)
        setStatus('on')
      } else if (state === 3) setStatus('getting')
      else if (state === 0 || state === 2) setStatus('paused')
    }

    const knock = setInterval(() => (v.answered ? clearInterval(knock) : tell({ event: 'listening' })), 400)
    const late = setTimeout(() => {
      if (v.answered) return
      setSilent(true)
      if (v.status === 'getting') setStatus('idle')
    }, PATIENCE)
    const tick = setInterval(() => {
      // Some browsers, phones above all, start a video only when it is tapped itself.
      if (v.status === 'getting' && !v.begun && (v.state === -1 || v.state === 5) && performance.now() - v.since > REFUSED) {
        setRefused(true)
        setStatus('paused')
      }
      if (v.status !== 'on' || v.target !== null || document.hidden) return
      const at = performance.now()
      const passed = ((at - v.seen) / 1000) * v.rate
      v.seen = at
      setSec((was) => was + passed)
    }, 250)
    window.addEventListener('message', hear)
    return () => {
      clearTimeout(late)
      clearInterval(knock)
      clearInterval(tick)
      window.removeEventListener('message', hear)
      // The frame leaves the page with this, so the next one starts from nothing.
      Object.assign(v, { answered: false, begun: false, target: null, pending: null, state: null })
      setRefused(false)
      setStatus('idle')
    }
  }, [command, here, seek, setStatus, tell])

  const toggle = useCallback(() => {
    const now = video.current.status
    if (now === 'on' || now === 'getting') {
      command('pauseVideo')
      setStatus('paused')
    } else start()
  }, [command, setStatus, start])

  const setRate = useCallback(
    (next: number) => {
      video.current.rate = next
      setRateState(next)
      command('setPlaybackRate', next)
    },
    [command]
  )

  return {
    frame,
    src: here ? `${YOUTUBE}/embed/${id}?enablejsapi=1&playsinline=1&rel=0&cc_load_policy=0&autoplay=1${startAt > 0 ? `&start=${startAt}` : ''}` : null,
    silent,
    refused,
    place,
    start,
    engine: { sec, length, status, rate, seek, toggle, setRate },
  }
}

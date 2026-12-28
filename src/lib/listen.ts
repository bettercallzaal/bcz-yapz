import { useSyncExternalStore } from 'react'
import type { TalkShape } from './voices'

export type PlayStatus = 'idle' | 'getting' | 'on' | 'paused' | 'failed'

export interface Track {
  slug: string
  href: string
  guest: string
  org?: string
  audioUrl: string
  /** For the small player and the lock screen. */
  cover: string
  lengthSec: number
  shape: TalkShape
}

export interface ListenState {
  track: Track | null
  sec: number
  length: number
  status: PlayStatus
  rate: number
  /** The big player for this track is on the screen, so the small one steps aside. */
  bigInView: boolean
}

export const RATES = [1, 1.25, 1.5, 1.75, 2, 0.8]
const HEARD = 'bcz-yapz-heard'
const START: ListenState = { track: null, sec: 0, length: 0, status: 'idle', rate: 1, bigInView: false }

// One sound for the whole site. It lives outside React, so it plays on while pages change.
let state = START
let audio: HTMLAudioElement | null = null
let savedAt = 0
const listeners = new Set<() => void>()

function set(change: Partial<ListenState>) {
  state = { ...state, ...change }
  listeners.forEach((tell) => tell())
}

function readHeard(): Record<string, number> {
  try {
    const all: unknown = JSON.parse(localStorage.getItem(HEARD) ?? '{}')
    return all && typeof all === 'object' ? (all as Record<string, number>) : {}
  } catch {
    return {}
  }
}

/** Where this person stopped last time, on this device only. */
export function heardTo(slug: string): number {
  const sec = readHeard()[slug]
  return typeof sec === 'number' && sec > 0 ? sec : 0
}

function remember() {
  const { track, sec, length } = state
  if (!track) return
  savedAt = sec
  try {
    const all = readHeard()
    // Finished, or hardly begun: start from the top next time.
    if (sec < 10 || (length > 0 && sec > length - 20)) delete all[track.slug]
    else all[track.slug] = Math.floor(sec)
    localStorage.setItem(HEARD, JSON.stringify(all))
  } catch {
    // Private windows can refuse. The sound still plays.
  }
}

function lockScreen() {
  const { track } = state
  if (!track || !('mediaSession' in navigator)) return
  const session = navigator.mediaSession
  session.metadata = new MediaMetadata({
    title: track.org ? `${track.guest}, ${track.org}` : track.guest,
    artist: 'BCZ YapZ with Zaal',
    album: 'BCZ YapZ',
    artwork: [{ src: new URL(track.cover, location.href).href }],
  })
  const keys: Array<[MediaSessionAction, MediaSessionActionHandler]> = [
    ['play', resume],
    ['pause', pause],
    ['seekbackward', () => seek(state.sec - 15)],
    ['seekforward', () => seek(state.sec + 15)],
    ['seekto', (e) => e.seekTime !== undefined && seek(e.seekTime)],
  ]
  for (const [name, act] of keys) {
    try {
      session.setActionHandler(name, act)
    } catch {
      // An older browser without this key.
    }
  }
}

function getAudio(): HTMLAudioElement {
  if (audio) return audio
  const el = new Audio()
  el.preload = 'metadata'
  el.addEventListener('playing', () => set({ status: 'on' }))
  el.addEventListener('waiting', () => !el.paused && set({ status: 'getting' }))
  el.addEventListener('pause', () => {
    if (state.status !== 'failed' && state.track) set({ status: 'paused' })
    remember()
  })
  el.addEventListener('ended', () => {
    set({ status: 'paused', sec: state.length })
    remember()
  })
  el.addEventListener('timeupdate', () => {
    if (el.seeking) return
    set({ sec: el.currentTime })
    if (Math.abs(el.currentTime - savedAt) > 5) remember()
  })
  el.addEventListener('loadedmetadata', () => {
    if (Number.isFinite(el.duration)) set({ length: el.duration })
    // Some phones forget a start place that was set before the sound had loaded.
    if (Math.abs(el.currentTime - state.sec) > 2) el.currentTime = state.sec
  })
  el.addEventListener('error', () => state.track && set({ status: 'failed' }))
  audio = el
  return el
}

export function play(track: Track, at?: number) {
  const el = getAudio()
  const same = state.track?.slug === track.slug && state.status !== 'failed'
  if (!same) {
    if (state.track) remember()
    const from = at ?? heardTo(track.slug)
    el.src = track.audioUrl
    // Before the sound has loaded this is kept as the place to start from.
    el.currentTime = from
    set({ track, sec: from, length: track.lengthSec, status: 'getting' })
    savedAt = from
    lockScreen()
  } else if (at !== undefined) {
    seek(at)
  }
  resume()
}

export function resume() {
  if (!state.track) return
  const el = getAudio()
  // A new source sets the speed back to normal, so it is set again on every start.
  el.defaultPlaybackRate = state.rate
  el.playbackRate = state.rate
  if (state.length > 0 && state.sec >= state.length - 1) seek(0)
  if (el.paused) set({ status: 'getting' })
  el.play().catch((why: unknown) => {
    // Stopped on purpose before it had begun, or the browser wants a tap first.
    if (why instanceof DOMException && why.name === 'AbortError') return
    set({ status: why instanceof DOMException && why.name === 'NotAllowedError' ? 'paused' : 'failed' })
  })
}

export function pause() {
  audio?.pause()
}

export function seek(to: number) {
  if (!state.track) return
  const target = Math.max(0, Math.min(to, (state.length || Infinity) - 0.5))
  getAudio().currentTime = target
  set({ sec: target })
}

export function setRate(rate: number) {
  if (audio) audio.playbackRate = rate
  set({ rate })
}

export function nextRate(rate: number): number {
  return RATES[(RATES.indexOf(rate) + 1) % RATES.length]
}

export function stop() {
  const el = audio
  remember()
  set({ ...START, rate: state.rate })
  if (!el) return
  el.pause()
  el.removeAttribute('src')
  el.load()
}

export function setBigInView(bigInView: boolean) {
  if (bigInView !== state.bigInView) set({ bigInView })
}

function subscribe(tell: () => void) {
  listeners.add(tell)
  return () => {
    listeners.delete(tell)
  }
}

export function useListen<T>(pick: (now: ListenState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => pick(state),
    () => pick(START)
  )
}

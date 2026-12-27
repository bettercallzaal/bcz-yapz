'use client'

import Image from 'next/image'
import { useEffect, useId, useRef, useState } from 'react'
import { connectPlayer, fitsPlayer, watch, type Status } from './twitch'

export function Video({
  hosts,
  onStatus,
}: {
  hosts: string[]
  onStatus: (status: Status) => void
}) {
  const mount = useRef<HTMLDivElement>(null)
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const [ready, setReady] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const node = mount.current!
    let disconnect: (() => void) | undefined
    let visible = false
    function sync() {
      const { width, height } = node.getBoundingClientRect()
      if (visible && fitsPlayer(width, height) && hosts.length) {
        disconnect ??= connectPlayer(node, hosts, (status, text) => {
          setReady(!text && !!node.querySelector('iframe'))
          onStatus(status)
          setMessage(text)
        })
      } else if (disconnect) {
        disconnect()
        disconnect = undefined
        setReady(false)
        onStatus('unknown')
        setMessage('')
      }
    }
    const resize = new ResizeObserver(sync)
    resize.observe(node)
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible ||= entry.isIntersecting
        sync()
      },
      { rootMargin: '150px' }
    )
    observer.observe(node)
    return () => {
      observer.disconnect()
      resize.disconnect()
      disconnect?.()
    }
  }, [hosts, onStatus])

  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl bg-black ring-1 ring-white/15">
      {!ready && (
        <a
          href={watch}
          className="absolute inset-0 isolate flex items-end justify-center rounded-2xl p-4 focus-visible:outline-2 focus-visible:outline-offset-[-5px]! focus-visible:outline-gold"
        >
          <Image
            fill
            src="/og-image.jpg"
            sizes="(min-width: 1100px) 1200px, 100vw"
            alt=""
            className="-z-10 object-cover"
          />
          {/* Phones stay on this artwork: Twitch needs a player of 400x300 or more (fitsPlayer). */}
          <span className="inline-flex min-h-11 items-center rounded-md bg-gold px-4 text-[15px] font-semibold text-navy">
            Watch BCZ YapZ on Twitch
          </span>
        </a>
      )}
      <div
        ref={mount}
        id={`twitch-${id}`}
        className={`absolute inset-0 empty:pointer-events-none [&_iframe]:block ${ready ? '' : 'invisible'}`}
      />
      {message && (
        <span
          role="status"
          className="pointer-events-none absolute top-3 left-3 rounded bg-black/90 px-3 py-2 text-[14px] text-white"
        >
          {message}
        </span>
      )}
    </div>
  )
}

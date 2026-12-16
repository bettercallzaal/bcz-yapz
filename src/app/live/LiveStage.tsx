'use client'

import { useCallback, useMemo, useState } from 'react'
import { useHostname } from '../_components/useHostname'
import { chatUrl, parents, watch, type Status } from './twitch'
import { Video } from './Video'

const control =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 text-sm font-semibold hover:border-gold hover:text-gold'

function Chat({ hosts }: { hosts: string[] }) {
  const [state, setState] = useState<'loading' | 'unverified' | 'failed'>('loading')
  const observeChat = useCallback((frame: HTMLIFrameElement | null) => {
    if (!frame) return
    const fail = () => setState('failed')
    frame.addEventListener('error', fail)
    return () => frame.removeEventListener('error', fail)
  }, [])
  return (
    <aside
      aria-label="Twitch chat"
      className="relative h-[440px] overflow-hidden rounded-2xl border border-white/15 bg-[#10121b] lg:h-full"
    >
      <div className="absolute inset-0 flex flex-col">
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-white/10 px-4 text-sm">
          <strong role="status">
            {state === 'loading'
              ? 'Loading chat...'
              : state === 'failed'
                ? 'Chat unavailable'
                : 'Chat not loading?'}
          </strong>
          <a
            className="text-gold hover:underline"
            target="_blank"
            rel="noopener noreferrer"
            href={watch + '/chat'}
          >
            Pop-out chat &#8599;
          </a>
        </div>
        {hosts.length > 0 && (
          <iframe
            className="min-h-0 w-full flex-1"
            title="BetterCallZaal Twitch chat"
            src={chatUrl(hosts)}
            loading="lazy"
            // Cross-origin frames can fire load even when blocked. Only a fresh
            // chat mount starts a new attempt after an explicit failure.
            onLoad={() => setState((previous) => (previous === 'failed' ? previous : 'unverified'))}
            ref={observeChat}
          />
        )}
      </div>
    </aside>
  )
}

export function LiveStage({ children }: { children?: React.ReactNode }) {
  const host = useHostname()
  const hosts = useMemo(
    () => (host ? parents(host, Array.from(location.ancestorOrigins ?? [])) : []),
    [host]
  )
  const [status, setStatus] = useState<Status>('unknown')
  const [cinema, setCinema] = useState(false)
  const [chat, setChat] = useState(false)

  function toggleCinema() {
    if (!cinema) setChat(false)
    setCinema(!cinema)
  }

  return (
    <div className={cinema ? 'mx-auto max-w-[1680px]' : 'mx-auto max-w-[1200px]'}>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4 sm:mb-7">
        <div>
          <p className="mb-2 text-[11px] font-bold tracking-[.2em] text-gold uppercase">
            BetterCallZaal &nbsp; / &nbsp; The ZABAL
          </p>
          <div className="flex items-center gap-3 sm:gap-5">
            {children && (
              <h1 className="text-[clamp(1.6rem,6.9vw,3.5rem)] leading-none font-black tracking-[-.055em]">
                BCZ YapZ <i className="text-gold">Live</i>
              </h1>
            )}
            <span
              role="status"
              aria-label="Twitch status"
              className={`rounded-md border px-2.5 py-1 text-[10px] font-bold tracking-widest uppercase ${status === 'live' ? 'border-red-400 bg-red-600 text-white' : 'border-white/20 bg-white/5 text-white/75'}`}
            >
              {status}
            </span>
          </div>
        </div>
        <div className="hidden gap-2 lg:flex">
          <button type="button" aria-pressed={cinema} onClick={toggleCinema} className={control}>
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <rect x="1" y="4" width="18" height="12" rx="2" />
              <path d="M5 8V7h2m6 6h2v-1" />
            </svg>
            {cinema ? 'Exit cinema' : 'Cinema mode'}
          </button>
          <button
            type="button"
            className={control}
            aria-expanded={chat}
            onClick={() => setChat(!chat)}
          >
            {chat ? 'Hide chat' : 'Show chat'}
          </button>
        </div>
      </div>
      <div className={chat ? 'grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]' : ''}>
        <div className="min-w-0">
          <div className={cinema && !chat ? '-mx-4 sm:-mx-8' : ''}>
            <Video hosts={hosts} onStatus={setStatus} />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2 sm:gap-3">
            <a
              className="inline-flex min-h-11 items-center rounded-full bg-gold px-5 text-sm font-bold text-black hover:bg-amber-300"
              href={watch}
            >
              Open Twitch &#8599;
            </a>
            <button
              type="button"
              className={control + ' lg:hidden'}
              aria-expanded={chat}
              onClick={() => setChat(!chat)}
            >
              {chat ? 'Hide chat' : 'Show chat'}
            </button>
            <button
              type="button"
              aria-pressed={cinema}
              onClick={toggleCinema}
              className="ml-auto min-h-11 text-sm font-semibold text-white/85 lg:hidden"
            >
              {cinema ? 'Exit cinema' : 'Cinema'}
            </button>
            <a
              className="ml-auto hidden lg:block text-sm text-white/75 hover:text-gold"
              href={watch + '/chat'}
              target="_blank"
              rel="noopener noreferrer"
            >
              Pop-out chat &#8599;
            </a>
          </div>
        </div>
        {chat && <Chat hosts={hosts} />}
      </div>
      {status !== 'live' && children}
    </div>
  )
}

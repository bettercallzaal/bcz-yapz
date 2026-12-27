'use client'

import { useCallback, useMemo, useState } from 'react'
import { useHostname } from '../_components/useHostname'
import { chatUrl, parents, watch, type Status } from './twitch'
import { Video } from './Video'

const control =
  'inline-flex min-h-12 items-center justify-center cursor-pointer rounded-xl bg-[#16243a] px-5 text-[16px] font-bold text-white transition hover:bg-[#22334d]'

const statusText: Record<Exclude<Status, 'unknown'>, string> = {
  live: 'Live',
  offline: 'Offline',
}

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
      id="twitch-chat"
      aria-label="Twitch chat"
      className="relative h-[440px] overflow-hidden rounded-2xl border border-white/10 bg-black lg:h-full lg:min-h-[440px]"
    >
      <div className="absolute inset-0 flex flex-col">
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-white/10 px-4 text-[15px]">
          <strong role="status">
            {state === 'loading'
              ? 'Loading chat...'
              : state === 'failed'
                ? 'Chat unavailable'
                : 'Twitch chat'}
          </strong>
          <a
            className="text-gold hover:underline"
            target="_blank"
            rel="noopener noreferrer"
            href={`${watch}/chat`}
          >
            Pop-out chat
          </a>
        </div>
        {hosts.length > 0 ? (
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
        ) : null}
      </div>
    </aside>
  )
}

export function LiveStage() {
  const host = useHostname()
  const hosts = useMemo(
    () => (host ? parents(host, Array.from(window.location.ancestorOrigins ?? [])) : []),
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
    <div className={`mx-auto ${cinema ? 'max-w-[1680px]' : 'max-w-[1240px]'}`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        {/* Only the player knows the status, so nothing shows until it says so. */}
        <div role="status" aria-label="Twitch status">
          {status === 'unknown' ? null : (
            <span
              className={`rounded-lg border px-3 py-1.5 text-[15px] font-bold ${
                status === 'live'
                  ? 'border-red-500 bg-red-600 text-white'
                  : 'border-white/10 bg-white/5 text-white/75'
              }`}
            >
              {statusText[status]}
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={toggleCinema} className={control}>
            {cinema ? 'Exit cinema' : 'Cinema mode'}
          </button>
          <button
            type="button"
            aria-expanded={chat}
            aria-controls={chat ? 'twitch-chat' : undefined}
            onClick={() => setChat(!chat)}
            className={control}
          >
            {chat ? 'Hide chat' : 'Show chat'}
          </button>
        </div>
      </div>
      <div className={chat ? 'grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_360px]' : ''}>
        <div className={`min-w-0 ${cinema && !chat ? '-mx-5' : ''}`}>
          <Video hosts={hosts} onStatus={setStatus} />
        </div>
        {chat ? <Chat hosts={hosts} /> : null}
      </div>
    </div>
  )
}

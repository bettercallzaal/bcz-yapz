'use client'

import { useState } from 'react'
import { useHostname } from '../_components/useHostname'

const CHANNEL = 'bettercallzaal'
const CONTROL =
  'min-h-11 rounded-md border border-white/10 bg-white/5 px-4 text-sm text-white/85 transition hover:border-[#f5a623]/60 hover:text-[#f5a623]'

export function LiveStage() {
  const parent = useHostname()
  const [cinema, setCinema] = useState(false)
  const [chat, setChat] = useState(true)

  if (!parent) {
    return <div className="aspect-video w-full rounded-2xl border border-white/10 bg-black" />
  }

  // Cinema and chat only change classes, so the player is never remounted
  // and playback carries on across both buttons.
  return (
    <div
      className={
        cinema
          ? 'lg:relative lg:left-1/2 lg:w-[min(94vw,1600px,142vh)] lg:-translate-x-1/2'
          : ''
      }
    >
      <div className="mb-3 flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={cinema}
          onClick={() => {
            setCinema(!cinema)
            setChat(cinema)
          }}
          className={`${CONTROL} hidden lg:block`}
        >
          {cinema ? 'Exit cinema' : 'Cinema mode'}
        </button>
        <button type="button" aria-pressed={chat} onClick={() => setChat(!chat)} className={CONTROL}>
          {chat ? 'Hide chat' : 'Show chat'}
        </button>
      </div>

      <div
        className={`grid grid-cols-1 gap-4 ${chat ? 'lg:grid-cols-[minmax(0,1fr)_360px]' : ''}`}
      >
        <div className="self-start overflow-hidden rounded-2xl border border-white/10 bg-black">
          <div className="relative aspect-video w-full">
            <iframe
              src={`https://player.twitch.tv/?channel=${CHANNEL}&parent=${parent}&muted=false`}
              allowFullScreen
              className="absolute inset-0 h-full w-full"
              title="bettercallzaal on Twitch"
            />
          </div>
        </div>

        <div
          className={`overflow-hidden rounded-2xl border border-white/10 bg-black ${chat ? '' : 'hidden'}`}
        >
          <iframe
            src={`https://www.twitch.tv/embed/${CHANNEL}/chat?parent=${parent}&darkpopout`}
            className="h-[420px] w-full border-0 lg:h-full lg:min-h-[480px]"
            title="Twitch chat"
          />
        </div>
      </div>
    </div>
  )
}

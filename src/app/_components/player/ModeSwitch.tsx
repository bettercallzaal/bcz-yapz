'use client'

import type { PlayData } from '@/lib/play-data'
import type { EpisodeControls } from './useEpisode'

/** Hear it or see it. Only when an episode has both. */
export function ModeSwitch({ data, controls }: { data: PlayData; controls: EpisodeControls }) {
  const { mode, change } = controls
  if (!data.track || !data.video) return null
  return (
    <div role="group" aria-label="Sound or video" className="flex shrink-0 rounded-full bg-[#16243a] p-1 text-[15px] font-bold">
      {(['listen', 'watch'] as const).map((m) => (
        <button
          key={m}
          type="button"
          aria-pressed={mode === m}
          onClick={() => change(m)}
          className="min-h-11 cursor-pointer rounded-full px-3.5 capitalize text-white/80 aria-pressed:bg-white aria-pressed:text-[#0a1628]"
        >
          {m}
        </button>
      ))}
    </div>
  )
}

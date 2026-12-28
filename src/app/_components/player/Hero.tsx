'use client'

import type { PlayData } from '@/lib/play-data'
import { Controls } from './Controls'
import { ModeSwitch } from './ModeSwitch'
import { Top } from './Top'
import type { EpisodeControls } from './useEpisode'

interface HeroProps {
  data: PlayData
  controls: EpisodeControls
  onFind?: () => void
  onChapters?: () => void
}

/** The top of an episode page: its cover, who is on it, and the player. */
export function Hero({ data, controls, onFind, onChapters }: HeroProps) {
  return (
    <Top
      controls={controls}
      label={`Play the episode with ${data.guest}`}
      cover={data.cover}
      faceAt={data.faceAt}
      coverAlt={`Episode cover, ${data.guest}`}
      videoTitle={`BCZ YapZ with ${data.guest}`}
      name={
        <>
          <p className="text-[15px] font-semibold text-white/70">{data.facts}</p>
          <h1 className="mt-1 text-[30px] max-[359px]:text-[24px] font-extrabold leading-[1.05] tracking-[-0.04em] [overflow-wrap:anywhere] sm:text-[44px] xl:text-[56px]">
            {data.guest}
            {data.org ? <span className="text-[#f5a623]"> {data.org}</span> : null}
          </h1>
          <div className="mt-2 flex empty:hidden">
            <ModeSwitch data={data} controls={controls} />
          </div>
        </>
      }
    >
      <Controls data={data} controls={controls} onFind={onFind} onChapters={onChapters} />
    </Top>
  )
}

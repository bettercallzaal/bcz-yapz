'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import type { PlayData } from '@/lib/play-data'
import { Controls } from './Controls'
import { ModeSwitch } from './ModeSwitch'
import { Top } from './Top'
import { useEpisode } from './useEpisode'

interface LatestPlayerProps {
  data: PlayData
  /** The show's cover. */
  cover: string
  title: string
  tagline: string
  children?: ReactNode
}

/** The top of Home: the show's cover, its name and host, and the newest episode ready to play. */
export function LatestPlayer({ data, cover, title, tagline, children }: LatestPlayerProps) {
  const controls = useEpisode(data)
  return (
    <Top
      controls={controls}
      label="The show and its newest episode"
      cover={cover}
      coverAlt={`${title} cover`}
      videoTitle={`${title} with ${data.guest}`}
      name={
        <>
          <h1 className="text-[30px] font-extrabold leading-none tracking-[-0.045em] sm:text-[44px] xl:text-[60px] [@media(max-height:640px)]:sm:text-[40px]">{title}</h1>
          <p className="mt-2 text-[17px] font-bold text-[#f5a623] sm:text-[20px]">Hosted by Zaal</p>
          <p className="mt-2 text-pretty text-[15px] leading-snug text-white/85 sm:text-[17px]">{tagline}</p>
        </>
      }
    >
      <div className="mt-4 md:mt-4 md:border-t md:border-white/15 md:pt-3">
        <p className="text-[15px] font-semibold text-white/70">
          <span className="text-[#f5a623]">Newest.</span> {data.facts}
        </p>
        <div className="mt-0.5 flex items-center justify-between gap-4">
          <h2 className="min-w-0 text-[28px] font-extrabold leading-[1.08] tracking-[-0.04em] [overflow-wrap:anywhere] sm:text-[36px] xl:text-[42px]">
            <Link href={data.href} className="hover:text-[#f5a623]">
              {data.guest}
              {data.org ? <span className="text-[#f5a623]"> {data.org}</span> : null}
            </Link>
          </h2>
          <ModeSwitch data={data} controls={controls} />
        </div>
      </div>
      <Controls data={data} controls={controls} />
      {children}
    </Top>
  )
}

'use client'

import Image from 'next/image'
import type { ReactNode } from 'react'
import { useBigInView } from './useBigInView'
import type { EpisodeControls } from './useEpisode'

interface TopProps {
  controls: EpisodeControls
  label: string
  cover: string
  coverAlt: string
  /** Where the face is, when the cover is cut from a wide picture. */
  faceAt?: string
  videoTitle: string
  /** Beside the cover on every screen. */
  name: ReactNode
  /** The player, under the name. */
  children: ReactNode
}

/** The first screen of Home and of an episode: cover, name, player. The video takes the cover's place once it plays. */
export function Top({ controls, label, cover, coverAlt, faceAt = '', videoTitle, name, children }: TopProps) {
  const box = useBigInView(controls.mine)
  const { frame, src } = controls.video
  const film = controls.mode === 'watch' && src !== null
  const columns = film
    ? 'md:grid-cols-2'
    : 'grid-cols-[minmax(0,5fr)_minmax(0,7fr)] sm:grid-cols-[230px_minmax(0,1fr)] sm:gap-x-8 md:grid-cols-[minmax(0,min(38vw,520px,64dvh))_minmax(0,1fr)]'
  return (
    <section
      ref={box}
      aria-label={label}
      className={`mx-auto grid max-w-[1280px] items-center gap-x-4 bg-[#0a1628] px-5 pb-6 pt-3 text-white md:gap-x-9 lg:gap-x-12 md:pb-8 md:pt-4 xl:gap-x-16 ${columns}`}
    >
      {film ? (
        // Never so tall that it pushes the buttons off the screen.
        <div className="mx-auto mb-4 w-full max-md:max-w-[80dvh] md:row-span-2 md:mb-0">
          <iframe
            ref={frame}
            src={src}
            title={videoTitle}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="aspect-video w-full rounded-xl bg-black sm:rounded-2xl"
          />
        </div>
      ) : (
        <Image
          src={cover}
          alt={coverAlt}
          width={1000}
          height={1000}
          priority
          sizes="(max-width: 640px) 42vw, (max-width: 767px) 230px, 520px"
          className={`aspect-square w-full rounded-xl object-cover shadow-[0_18px_60px_rgba(0,0,0,0.5)] sm:rounded-2xl md:row-span-2 ${faceAt}`}
        />
      )}
      <div className="min-w-0 md:self-end">{name}</div>
      <div className={`min-w-0 md:self-start ${film ? '' : 'col-span-2 md:col-span-1'}`}>{children}</div>
    </section>
  )
}

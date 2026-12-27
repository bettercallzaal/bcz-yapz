import Image from 'next/image'
import Link from 'next/link'
import type { Episode } from '@/lib/types'
import { episodeCanonicalPath } from '@/lib/episode-path'
import { longDate } from '@/lib/long-date'

interface FeaturedEpisodeProps {
  episode: Episode
  /** The whole catalog, for the link rule. */
  episodes: Episode[]
}

/** The newest episode, with its whole cover: 16:9, never cropped. */
export function FeaturedEpisode({ episode, episodes }: FeaturedEpisodeProps) {
  const { frontmatter, hasYoutube, thumbnailUrl, displayDate, durationMin } = episode
  const facts = [
    frontmatter.episode ? `Episode ${frontmatter.episode}` : null,
    longDate(displayDate),
    durationMin ? `${durationMin} min` : null,
    hasYoutube ? null : 'Video not posted yet',
  ].filter(Boolean)

  return (
    <section className="bg-[#0a1628] px-5 pb-6 max-sm:pb-4 pt-7 max-sm:pt-4 text-white lg:pt-16">
      <Link href={episodeCanonicalPath(episode, episodes)} className="group mx-auto grid max-w-[1240px] gap-6 max-sm:gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-12">
        <div className="overflow-hidden rounded-2xl">
          <Image
            src={thumbnailUrl}
            alt={`BCZ YapZ with ${frontmatter.guest}`}
            width={1280}
            height={720}
            sizes="(max-width: 1024px) 100vw, 740px"
            className="block h-auto w-full transition duration-500 group-hover:scale-[1.02] motion-reduce:transition-none"
          />
        </div>
        <div>
          <p className="text-[15px] font-semibold text-white/70">Latest. {facts.join(', ')}</p>
          <h2 className="mt-2.5 text-[clamp(52px,14vw,104px)] max-sm:text-[30px] sm:max-lg:text-[56px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-[0.9] tracking-[-0.055em] [overflow-wrap:anywhere] lg:text-[clamp(64px,7.4vw,112px)]">{frontmatter.guest}</h2>
          {frontmatter.guest_org ? <p className="mt-3 text-[24px] max-sm:text-[18px] font-bold tracking-[-0.02em] text-[#f5a623]">{frontmatter.guest_org}</p> : null}
          {frontmatter.summary ? <p className="mt-4 line-clamp-4 text-[17px] max-sm:text-[16px] leading-normal text-white/85">{frontmatter.summary}</p> : null}
          <span className="mt-5 inline-block border-b-[3px] border-[#f5a623] pb-1 text-[18px] max-sm:text-[16px] font-bold">{hasYoutube ? 'Watch and read along' : 'Read the episode'}</span>
        </div>
      </Link>
    </section>
  )
}

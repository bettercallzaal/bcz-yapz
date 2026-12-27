import Image from 'next/image'
import Link from 'next/link'
import { episodeCanonicalPath } from '@/lib/episode-path'
import type { Episode } from '@/lib/types'
import { SearchBox } from '../_components/SearchBox'

interface ReplaysProps {
  /** The whole catalog, which episodeCanonicalPath needs. */
  episodes: Episode[]
  /** Picture of the guest on the call, by slug. */
  stills: Record<string, string>
}

export function Replays({ episodes, stills }: ReplaysProps) {
  const replays = episodes.filter((ep) => ep.hasYoutube).slice(0, 4)

  return (
    <section className="mx-auto mt-16 max-sm:mt-8 max-w-[1240px]">
      <div className="mb-7 max-sm:mb-4 grid gap-5 lg:grid-cols-[7fr_5fr] lg:items-end">
        <h2 className="text-balance text-[clamp(32px,7vw,56px)] max-sm:text-[23px] sm:max-lg:text-[38px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-none tracking-[-0.045em]">
          Nobody on? Catch up.
        </h2>
        <SearchBox />
      </div>
      <div className="grid gap-x-5 gap-y-9 max-sm:gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
        {replays.map((ep) => (
          <Link key={ep.slug} href={episodeCanonicalPath(ep, episodes)} className="group">
            <span className="relative block aspect-video overflow-hidden rounded-2xl bg-black">
              <Image
                src={stills[ep.slug] ?? ep.thumbnailUrl}
                alt=""
                fill
                sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none"
              />
            </span>
            <h3 className="mt-3 text-[25px] max-sm:text-[19px] font-extrabold leading-tight tracking-[-0.035em] group-hover:text-[#f5a623]">
              {ep.frontmatter.guest}
            </h3>
            <p className="text-[15px] text-white/70">
              {[ep.frontmatter.guest_org, ep.frontmatter.episode ? `episode ${ep.frontmatter.episode}` : null]
                .filter(Boolean)
                .join(', ')}
            </p>
          </Link>
        ))}
      </div>
    </section>
  )
}

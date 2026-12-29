import Image from 'next/image'
import Link from 'next/link'
import { callStills } from '@/lib/calls'
import { episodeCanonicalPath } from '@/lib/episode-path'
import type { Episode } from '@/lib/types'
import { ListenOn } from './ListenOn'

/** Two episodes for someone who has never heard of the show. Each line comes from the episode itself. */
export const START_HERE: ReadonlyArray<{ slug: string; line: string; picture?: string }> = [
  {
    slug: '2026-04-21-hannah-farmdrop',
    line: 'How volunteers in Maine help get food from local farms to the people nearby.',
  },
  {
    slug: '2026-11-21-moses-polyraiders',
    line: 'Raising money for sanitary products, so girls do not have to miss school.',
    // From the same call, a clearer moment than the still in public/calls.
    picture: '/start-here/moses.webp',
  },
]

interface StartHereProps {
  episodes: Episode[]
  heading?: string
  /** The places to listen, shown under the two on a phone. */
  listen?: boolean
}

export function StartHere({ episodes, heading = 'New here? Start with these.', listen = true }: StartHereProps) {
  const stills = callStills(episodes)
  const picks = START_HERE.flatMap(({ slug, line, picture }) => {
    const ep = episodes.find((item) => item.slug === slug)
    return ep ? [{ ep, line, picture: picture ?? stills[slug] ?? ep.thumbnailUrl }] : []
  })
  if (picks.length === 0) return null
  return (
    <section aria-labelledby="start-here" className="bg-[#0a1628] text-white">
      <div className="mx-auto max-w-[1280px] px-5 md:pt-2 lg:pt-6">
        <h2 id="start-here" className="text-[22px] font-extrabold leading-tight tracking-[-0.035em] sm:text-[28px]">
          {heading}
        </h2>
        <ul className="mt-2.5 grid grid-cols-2 gap-3.5 md:mt-3 md:gap-8">
          {picks.map(({ ep, line, picture }) => (
            <li key={ep.slug}>
              <Link href={episodeCanonicalPath(ep, episodes)} className="group block lg:flex lg:items-center lg:gap-4">
                <Image
                  src={picture}
                  alt=""
                  width={640}
                  height={360}
                  sizes="(max-width: 1023px) 46vw, 240px"
                  className="aspect-video w-full shrink-0 rounded-lg object-cover lg:w-[240px]"
                />
                <span className="block min-w-0 max-lg:mt-2">
                  <b className="block text-[17px] font-extrabold leading-tight tracking-[-0.02em] group-hover:text-[#f5a623] sm:text-[21px]">
                    {ep.frontmatter.guest}
                    {ep.frontmatter.guest_org ? <span className="text-[#f5a623]"> {ep.frontmatter.guest_org}</span> : null}
                  </b>
                  <span className="mt-1 block text-[15px] leading-snug text-white/85 sm:text-[16px]">{line}</span>
                  {ep.durationMin ? <span className="mt-1 block text-[14px] text-white/70">{ep.durationMin} min</span> : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {/* On a phone this waits until after the two episodes, so they fit the first screen. */}
        {listen ? (
          <div className="mt-6 md:hidden">
            <ListenOn />
          </div>
        ) : null}
      </div>
    </section>
  )
}

import type { Metadata } from 'next'
import { SITE_SHARE_IMAGE } from '@/lib/config'
import Image from 'next/image'
import Link from 'next/link'
import { Directory } from '@/app/_components/Directory'
import { FaceStrip } from '@/app/_components/FaceStrip'
import { FollowFooter } from '@/app/_components/FollowFooter'
import { countGuests } from '@/lib/archive'
import { callStills, FACE_AT } from '@/lib/calls'
import { getAllEpisodes } from '@/lib/episodes'
import { episodeCanonicalPath } from '@/lib/episode-path'

const SITE_URL = 'https://bczyapz.com'

export const metadata: Metadata = {
  title: 'Guests - BCZ YapZ',
  description:
    'Every builder, founder, and organizer Zaal has sat down with on BCZ YapZ.',
  alternates: { canonical: `${SITE_URL}/guests` },
  openGraph: {
    images: [SITE_SHARE_IMAGE],
    title: 'BCZ YapZ - Guests',
    description: 'The full archive of guests, by appearance.',
    type: 'website',
    url: `${SITE_URL}/guests`,
  },
}

export const revalidate = 3600

export default async function GuestsPage() {
  const episodes = await getAllEpisodes()
  const stills = callStills(episodes)
  const faces = episodes.flatMap((ep) => stills[ep.slug] ?? [])
  const half = Math.ceil(faces.length / 2)

  return (
    <main className="bg-[#0a1628] text-white">
      <div className="grid gap-2 pt-2">
        <FaceStrip faces={faces.slice(0, half)} />
        <FaceStrip faces={faces.slice(half)} back />
      </div>

      <div className="mx-auto max-w-[1280px] px-5 pb-20 max-sm:pb-10 pt-9 max-sm:pt-5">
        <h1 className="text-balance text-[clamp(46px,11vw,104px)] max-sm:text-[32px] sm:max-lg:text-[56px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-[0.93] tracking-[-0.055em]">
          {countGuests(episodes)} people took the other seat.
        </h1>
        <p className="mt-6 max-sm:mt-4 max-w-[34em] text-[19px] max-sm:text-[16px] leading-relaxed text-white/85">
          Every guest on BCZ YapZ, newest first. Pick a face to watch the talk and read the words.
        </p>

        <Directory
          label="Find a guest or project"
          className="mt-7 max-sm:mt-4 grid grid-cols-2 gap-x-3 gap-y-7 max-sm:gap-y-4 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4"
          entries={episodes.map((ep) => {
            const { guest, guest_org: org, episode } = ep.frontmatter
            return {
              keywords: `${guest} ${org ?? ''}`,
              card: (
                <li key={ep.slug}>
                  <Link href={episodeCanonicalPath(ep, episodes)} className="group block">
                    <span className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-black">
                      <Image
                        src={stills[ep.slug] ?? ep.thumbnailUrl}
                        alt=""
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px"
                        className={`object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none ${FACE_AT[ep.slug] ?? ''}`}
                      />
                    </span>
                    <strong className="mt-3 block text-[21px] max-sm:text-[17px] font-extrabold leading-tight tracking-[-0.03em] group-hover:text-[#f5a623] sm:text-[25px]">
                      {guest}
                    </strong>
                    {org ? <span className="block text-[16px] font-semibold text-[#f5a623]">{org}</span> : null}
                    <span className="mt-0.5 block text-[14px] text-white/70">
                      {episode ? `Episode ${episode}` : 'BCZ YapZ'}
                    </span>
                  </Link>
                </li>
              ),
            }
          })}
        />
      </div>
      <FollowFooter />
    </main>
  )
}

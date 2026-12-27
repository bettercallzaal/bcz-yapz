import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { SITE_SHARE_IMAGE } from '@/lib/config'
import { callStills } from '@/lib/calls'
import { EpisodeListCard } from '@/app/_components/EpisodeListCard'
import { FollowFooter } from '@/app/_components/FollowFooter'
import { episodeCanonicalPath } from '@/lib/episode-path'
import { getAllEpisodes } from '@/lib/episodes'
import { CREATORZ, creatorzEpisodes } from '@/lib/series'

const SITE_URL = 'https://bczyapz.com'

export const metadata: Metadata = {
  title: `${CREATORZ.title} - BCZ YapZ`,
  description: CREATORZ.lede,
  alternates: { canonical: `${SITE_URL}/creatorz` },
  openGraph: {
    images: [SITE_SHARE_IMAGE],
    title: `BCZ YapZ - ${CREATORZ.title}`,
    description: CREATORZ.lede,
    type: 'website',
    url: `${SITE_URL}/creatorz`,
  },
}

export const revalidate = 3600

export default async function CreatorzPage() {
  const all = await getAllEpisodes()
  const episodes = creatorzEpisodes(all)

  const stills = callStills(all)
  const shown = episodes.length > 0 ? episodes : all.slice(0, 3)

  return (
    <main className="bg-[#0a1628] text-white">
      <div className="mx-auto grid max-w-[1280px] gap-9 max-sm:gap-5 px-5 pb-16 max-sm:pb-8 pt-8 max-sm:pt-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-14">
        <div>
          <h1 className="text-[clamp(58px,15vw,128px)] lg:max-xl:text-[92px] max-sm:text-[32px] sm:max-lg:text-[56px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-[0.88] tracking-[-0.06em]">{CREATORZ.name}</h1>
          <p className="mt-6 max-sm:mt-4 max-w-[30em] text-[19px] max-sm:text-[16px] leading-relaxed text-white/85">{CREATORZ.lede}</p>
          <p className="mt-4 text-[17px] max-sm:text-[16px] font-semibold text-[#f5a623]">A BCZ YapZ series</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Image
            src="/guest/seat-zaal.webp"
            alt="Zaal, laughing on a video call"
            width={520}
            height={650}
            priority
            sizes="(max-width: 1024px) 50vw, 310px"
            className="aspect-[4/5] h-auto w-full rounded-2xl object-cover"
          />
          {episodes[0] ? (
            <Link
              href={episodeCanonicalPath(episodes[0], all)}
              className="relative block overflow-hidden rounded-2xl bg-black"
            >
              <Image
                src={stills[episodes[0].slug] ?? episodes[0].thumbnailUrl}
                alt={`${episodes[0].frontmatter.guest} on ${CREATORZ.name}`}
                fill
                sizes="(max-width: 1024px) 50vw, 310px"
                className="object-cover"
              />
            </Link>
          ) : (
            <div className="relative isolate flex items-end overflow-hidden rounded-2xl bg-[#1b1048] p-4 lg:p-6">
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 animate-breathe bg-[url(/guest/shards.svg)] bg-cover bg-center motion-reduce:animate-none"
              />
              <p className="text-balance text-[clamp(24px,6.4vw,44px)] max-sm:text-[18px] font-extrabold leading-[0.98] tracking-[-0.045em]">
                The first interview is on the way.
              </p>
            </div>
          )}
        </div>
      </div>

      <section className="mx-auto max-w-[1280px] px-5 pb-20 max-sm:pb-10">
        <h2 className="text-balance text-[clamp(32px,7vw,56px)] max-sm:text-[23px] sm:max-lg:text-[38px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-none tracking-[-0.045em]">
          {episodes.length > 0 ? 'The interviews' : 'Until then, watch BCZ YapZ.'}
        </h2>
        <ul className="mt-8 max-sm:mt-5 grid gap-x-5 gap-y-10 max-sm:gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((ep) => (
            <li key={ep.slug}>
              <EpisodeListCard
                episode={ep}
                href={episodeCanonicalPath(ep, all)}
                chapters={null}
                still={stills[ep.slug]}
              />
            </li>
          ))}
        </ul>
        <Link
          href="/#archive"
          className="mt-10 max-sm:mt-6 inline-flex min-h-[54px] max-sm:min-h-12 items-center rounded-xl bg-[#16243a] px-6 text-[17px] max-sm:text-[16px] font-extrabold transition hover:bg-[#22334d]"
        >
          See the full archive
        </Link>
      </section>
      <FollowFooter />
    </main>
  )
}

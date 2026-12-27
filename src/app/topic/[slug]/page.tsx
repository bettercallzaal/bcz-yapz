import type { Metadata } from 'next'
import { SITE_SHARE_IMAGE } from '@/lib/config'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { getAllEpisodes } from '@/lib/episodes'
import { episodeCanonicalPath } from '@/lib/episode-path'
import { callStills } from '@/lib/calls'
import { longDate } from '@/lib/long-date'
import { EpisodeListCard } from '@/app/_components/EpisodeListCard'
import { FollowFooter } from '@/app/_components/FollowFooter'

const SITE_URL = 'https://bczyapz.com'

export const revalidate = 3600

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const episodes = await getAllEpisodes()
  const topics = new Set<string>()
  for (const ep of episodes)
    for (const t of ep.frontmatter.topics) topics.add(t)
  return [...topics].map((slug) => ({ slug }))
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params
  const label = slug.replace(/-/g, ' ')
  const title = `${label} on BCZ YapZ`
  const description = `Every BCZ YapZ episode tagged ${label}.`
  return {
    title: `${label} - BCZ YapZ`,
    description,
    alternates: { canonical: `${SITE_URL}/topic/${slug}` },
    openGraph: {
      images: [SITE_SHARE_IMAGE],
      title,
      description,
      type: 'website',
      url: `${SITE_URL}/topic/${slug}`,
    },
  }
}

export default async function TopicPage({ params }: PageProps) {
  const { slug } = await params
  const episodes = await getAllEpisodes()
  const matching = episodes.filter((ep) =>
    ep.frontmatter.topics.includes(slug)
  )
  if (matching.length === 0) notFound()

  const label = slug.replace(/-/g, ' ')
  const stills = callStills(episodes)
  // The newest one with a picture of the guest on the call leads.
  const first = matching.find((ep) => stills[ep.slug]) ?? matching[0]
  const rest = matching.filter((ep) => ep !== first)
  const { guest, guest_org: org, summary, episode } = first.frontmatter
  const facts = [
    episode ? `Episode ${episode}` : null,
    longDate(first.displayDate),
    first.durationMin ? `${first.durationMin} min` : null,
  ].filter(Boolean)
  const nearby = [...new Set(matching.flatMap((ep) => ep.frontmatter.topics))].filter((t) => t !== slug)

  return (
    <main className="bg-[#0a1628] text-white">
      <div className="mx-auto grid max-w-[1280px] gap-8 max-sm:gap-5 px-5 pt-8 max-sm:pt-5 lg:grid-cols-[5fr_7fr] lg:items-center lg:gap-12">
        <div>
          <h1 className="text-balance break-words text-[clamp(46px,12vw,84px)] max-sm:text-[32px] sm:max-lg:text-[56px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-[0.92] tracking-[-0.055em] text-[#f5a623]">
            {label}
          </h1>
          <p className="mt-4 text-[19px] max-sm:text-[16px] text-white/85">
            {matching.length === 1 ? 'One episode gets into it.' : `${matching.length} episodes get into it.`}
          </p>
        </div>
        <Link href={episodeCanonicalPath(first, episodes)} className="group block">
          <span className="relative block aspect-video overflow-hidden rounded-2xl bg-black">
            <Image
              src={stills[first.slug] ?? first.thumbnailUrl}
              alt=""
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 740px"
              className="animate-breathe object-cover motion-reduce:animate-none"
            />
          </span>
          <strong className="mt-4 block text-[clamp(30px,7vw,44px)] max-sm:text-[20px] sm:max-lg:text-[38px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-none tracking-[-0.045em] group-hover:text-[#f5a623]">
            {guest}
            {org ? <em className="text-[22px] max-sm:text-[18px] not-italic tracking-[-0.02em] text-[#f5a623]"> {org}</em> : null}
          </strong>
          {summary ? <span className="mt-3 line-clamp-3 text-[17px] max-sm:text-[16px] leading-relaxed text-white/85">{summary}</span> : null}
          <span className="mt-2 block text-[15px] text-white/70">{facts.join(', ')}</span>
        </Link>
      </div>

      {rest.length > 0 ? (
        <ul className="mx-auto mt-14 max-sm:mt-8 grid max-w-[1280px] gap-x-5 gap-y-10 max-sm:gap-y-6 px-5 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((ep) => (
            <li key={ep.slug}>
              <EpisodeListCard
                episode={ep}
                href={episodeCanonicalPath(ep, episodes)}
                chapters={null}
                still={stills[ep.slug]}
              />
            </li>
          ))}
        </ul>
      ) : null}

      <section className="mx-auto max-w-[1280px] px-5 py-20 max-sm:py-10">
        {nearby.length > 0 ? (
          <>
            <h2 className="text-balance text-[clamp(32px,7vw,56px)] max-sm:text-[23px] sm:max-lg:text-[38px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-none tracking-[-0.045em]">
              {matching.length === 1 ? 'Also in this talk' : 'Also in these talks'}
            </h2>
            <ul className="mt-6 max-sm:mt-4 flex flex-wrap gap-x-7 gap-y-1 text-[clamp(20px,4.6vw,27px)] max-sm:text-[17px] font-bold tracking-[-0.025em]">
              {nearby.map((t) => (
                <li key={t}>
                  <Link href={`/topic/${t}`} prefetch={false} className="inline-flex min-h-11 items-center hover:text-[#f5a623]">
                    {t.replace(/-/g, ' ')}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : null}
        <Link
          href="/topics"
          className="mt-8 max-sm:mt-5 inline-flex min-h-[54px] max-sm:min-h-12 items-center rounded-xl bg-[#16243a] px-6 text-[17px] max-sm:text-[16px] font-extrabold transition hover:bg-[#22334d]"
        >
          All topics
        </Link>
      </section>
      <FollowFooter />
    </main>
  )
}

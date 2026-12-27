import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import { getAllEpisodes } from '@/lib/episodes'
import { episodeCommentSlug } from '@/lib/invite'
import {
  adjacentEpisodes,
  episodeCanonicalPath,
  episodeSharePath,
  episodeStaticParams,
  resolveEpisodeParam,
} from '@/lib/episode-path'
import { parseChapters } from '@/lib/chapters'
import { groupTalk } from '@/lib/talk'
import { parseTranscript } from '@/lib/transcript'
import { longDate } from '@/lib/long-date'
import { callStills } from '@/lib/calls'
import { relatedEpisodes } from '@/lib/related'
import { guestLinks } from '@/lib/guest-links'
import { BCZ_YAPZ_PAGE } from '@/lib/config'
import { ShareButtons } from '@/app/_components/ShareButtons'
import { FollowFooter } from '@/app/_components/FollowFooter'
import { Comments } from '@/app/_components/Comments'
import { Player } from './Player'

const SITE_URL = 'https://bczyapz.com'

function isoDuration(min: number | null): string | undefined {
  if (!min) return undefined
  return `PT${min}M`
}

export const revalidate = 3600

export async function generateStaticParams() {
  return episodeStaticParams(await getAllEpisodes())
}

function absoluteImageUrl(url: string): string {
  return url.startsWith('/') ? `${SITE_URL}${url}` : url
}

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const episodes = await getAllEpisodes()
  const resolved = resolveEpisodeParam(episodes, slug)
  if (resolved.type === 'missing') return { title: 'Episode not found - BCZ YapZ' }
  const ep = resolved.episode
  const canonicalUrl = `${SITE_URL}${resolved.type === 'redirect' ? resolved.to : resolved.canonicalPath}`

  const fm = ep.frontmatter
  const epNum = fm.episode ?? ''
  const title = `${epNum ? `Ep ${epNum} - ` : ''}${fm.guest}${fm.guest_org ? ` (${fm.guest_org})` : ''} - BCZ YapZ`
  const description = fm.summary || `${fm.guest} on BCZ YapZ`
  // One image for every platform: the episode's own thumbnail, else the shared
  // default. Same URL in og:image and twitter:image. Site thumbnails live in
  // public/thumbnails (1600x900); any absolute override is assumed 1280x720.
  const image = {
    url: absoluteImageUrl(ep.thumbnailUrl),
    ...(ep.thumbnailUrl.startsWith('/')
      ? { width: 1600, height: 900 }
      : { width: 1280, height: 720 }),
    alt: title,
  }

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      type: 'article',
      url: canonicalUrl,
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image.url],
    },
  }
}

export default async function EpisodePage({ params }: PageProps) {
  const { slug } = await params
  const episodes = await getAllEpisodes()
  const resolved = resolveEpisodeParam(episodes, slug)
  if (resolved.type === 'missing') notFound()
  // Temporary on purpose: the number in the target can move to another episode,
  // and a browser keeps a permanent redirect for good.
  if (resolved.type === 'redirect') redirect(resolved.to)
  const ep = resolved.episode

  const fm = ep.frontmatter
  const epNum = fm.episode
  const chapters = await parseChapters(ep.slug)
  const transcript = parseTranscript(ep.slug)
  const links = guestLinks(fm.guest_links)
  const related = relatedEpisodes(ep, episodes, 3)
  const { previous, next } = adjacentEpisodes(ep, episodes)

  const youtubeId = fm.youtube_video_id
  const youtubeUrl = fm.youtube_url
  const stills = callStills(episodes)
  const facts = [
    epNum ? `Episode ${epNum}` : null,
    longDate(ep.displayDate),
    ep.durationMin ? `${ep.durationMin} min` : null,
  ].filter(Boolean)
  const heading = (
    <>
      <h1>
        {fm.guest}
        {fm.guest_org ? <span> {fm.guest_org}</span> : null}
      </h1>
      <p>{facts.join(', ')}</p>
    </>
  )
  const episodeUrl = `${SITE_URL}${resolved.canonicalPath}`
  const shareUrl = `${SITE_URL}${episodeSharePath(ep, episodes)}`

  const shareTitle = `${fm.guest}${fm.guest_org ? ` (${fm.guest_org})` : ''} on BCZ YapZ`

  const episodeLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'PodcastEpisode',
    name: shareTitle,
    url: episodeUrl,
    description: fm.summary || `${fm.guest} on BCZ YapZ`,
    datePublished: ep.displayDate ?? undefined,
    timeRequired: isoDuration(ep.durationMin),
    image: ep.thumbnailUrl ? absoluteImageUrl(ep.thumbnailUrl) : undefined,
    inLanguage: fm.language ?? 'en',
    partOfSeries: {
      '@type': 'PodcastSeries',
      name: 'BCZ YapZ',
      url: SITE_URL,
    },
    author: {
      '@type': 'Person',
      name: fm.host,
      url: BCZ_YAPZ_PAGE.hostFarcaster,
    },
  }

  if (youtubeUrl) {
    episodeLd.associatedMedia = {
      '@type': 'MediaObject',
      contentUrl: youtubeUrl,
      embedUrl: youtubeId ? `https://www.youtube.com/embed/${youtubeId}` : undefined,
    }
  }

  return (
    <main className="min-h-screen bg-[#0a1628] text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(episodeLd) }}
      />
      {youtubeId ? (
        <Player
          videoId={youtubeId}
          videoUrl={youtubeUrl ?? `https://www.youtube.com/watch?v=${youtubeId}`}
          guest={fm.guest}
          title={heading}
          cover={ep.thumbnailUrl}
          chapters={(chapters ?? []).map((ch) => ({ sec: chapterToSec(ch.timestamp), title: ch.title }))}
          talk={groupTalk(transcript?.paragraphs ?? [], fm.youtube_duration_sec)}
          lengthSec={fm.youtube_duration_sec ?? (ep.durationMin ?? 0) * 60}
          videoEnd={fm.youtube_duration_sec ?? null}
        />
      ) : (
        <header className="mx-auto max-w-[1280px] px-5 pt-8 max-sm:pt-5 text-[17px] max-sm:text-[16px] text-white/75 [&_h1]:text-[clamp(44px,10vw,88px)] [&_h1]:font-extrabold [&_h1]:leading-[0.95] [&_h1]:tracking-[-0.05em] [&_h1]:text-white [&_h1_span]:text-[#f5a623]">
          {heading}
          <Image
            src={ep.thumbnailUrl}
            alt=""
            width={1280}
            height={720}
            sizes="(max-width: 1240px) 100vw, 1240px"
            className="mt-6 max-sm:mt-4 h-auto w-full rounded-2xl"
          />
          {youtubeUrl ? (
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 max-sm:mt-4 inline-flex min-h-[54px] max-sm:min-h-12 items-center rounded-xl bg-[#f5a623] px-6 font-extrabold text-[#0a1628]"
            >
              Watch on YouTube
            </a>
          ) : null}
        </header>
      )}

      <div className="mx-auto grid max-w-[1280px] gap-12 max-sm:gap-7 px-5 py-14 max-sm:py-8 lg:grid-cols-[7fr_5fr]">
        <section>
          <h2 className="text-[clamp(32px,7vw,48px)] max-sm:text-[23px] sm:max-lg:text-[38px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-none tracking-[-0.045em]">
            What they talk about
          </h2>
          {fm.summary ? (
            <p className="mt-5 max-w-[38em] text-[18px] max-sm:text-[16px] leading-relaxed text-white/85">{fm.summary}</p>
          ) : null}
          {fm.topics.length > 0 ? (
            <ul className="mt-5 flex flex-wrap gap-x-6 text-[17px] max-sm:text-[16px] font-semibold text-[#f5a623]">
              {fm.topics.map((topic) => (
                <li key={topic}>
                  <Link href={`/topic/${topic}`} className="inline-flex min-h-11 items-center hover:text-white">
                    {topic.replace(/-/g, ' ')}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
        <div className="grid content-start gap-7 max-sm:gap-4">
          {links.length > 0 ? (
            <section>
              <h2 className="text-[22px] max-sm:text-[18px] font-extrabold tracking-[-0.03em]">Find {fm.guest}</h2>
              <ul aria-label="Guest links" className="mt-1 flex flex-wrap gap-x-6 text-[17px] max-sm:text-[16px] font-semibold">
                {links.map((link) => (
                  <li key={link.url}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center text-[#f5a623] hover:text-white"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          <ShareButtons
            url={shareUrl}
            guestName={fm.guest}
            guestOrg={fm.guest_org}
            guestLinks={fm.guest_links}
          />
          {previous || next ? (
            <nav
              aria-label="Previous and next episode"
              className="flex flex-wrap gap-x-8 text-[17px] max-sm:text-[16px] font-semibold text-white/85"
            >
              {previous ? (
                <Link
                  href={episodeCanonicalPath(previous, episodes)}
                  className="inline-flex min-h-11 items-center hover:text-[#f5a623]"
                >
                  &larr; Ep {previous.frontmatter.episode} {previous.frontmatter.guest}
                </Link>
              ) : null}
              {next ? (
                <Link
                  href={episodeCanonicalPath(next, episodes)}
                  className="inline-flex min-h-11 items-center hover:text-[#f5a623]"
                >
                  Ep {next.frontmatter.episode} {next.frontmatter.guest} &rarr;
                </Link>
              ) : null}
            </nav>
          ) : null}
        </div>
      </div>

      <Comments slug={episodeCommentSlug(ep)} />

      {related.length > 0 ? (
        <section className="mx-auto max-w-[1280px] px-5 pb-16 max-sm:pb-8 pt-6 max-sm:pt-4">
          <h2 className="text-[clamp(32px,7vw,48px)] max-sm:text-[23px] sm:max-lg:text-[38px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-none tracking-[-0.045em]">
            Hear these next
          </h2>
          <ul className="mt-7 max-sm:mt-4 grid gap-6 max-sm:gap-4 sm:grid-cols-3">
            {related.map((relEp) => (
              <li key={relEp.slug}>
                <Link href={episodeCanonicalPath(relEp, episodes)} className="group block">
                  <span className="relative block aspect-video overflow-hidden rounded-[14px] bg-black">
                    <Image
                      src={stills[relEp.slug] ?? relEp.thumbnailUrl}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 100vw, 400px"
                      className="object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none"
                    />
                  </span>
                  <strong className="mt-3 block text-[24px] max-sm:text-[18px] font-extrabold leading-tight tracking-[-0.035em] group-hover:text-[#f5a623]">
                    {relEp.frontmatter.guest}
                  </strong>
                  <span className="text-[16px] text-white/70">
                    {relEp.frontmatter.guest_org ?? `Episode ${relEp.frontmatter.episode ?? ''}`}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <FollowFooter />
    </main>
  )
}

function chapterToSec(ts: string): number {
  const parts = ts.split(':').map((p) => Number(p))
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2]
  if (parts.length === 2) return parts[0] * 60 + parts[1]
  return 0
}

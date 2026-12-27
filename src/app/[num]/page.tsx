import { notFound, redirect } from 'next/navigation'
import Image from 'next/image'
import type { Metadata } from 'next'
import { getAllEpisodes } from '@/lib/episodes'
import { episodeByShortName, episodeCanonicalPath, episodeShortName } from '@/lib/episode-path'
import { getAllUpcoming, guestLink } from '@/lib/upcoming'
import { SITE_SHARE_IMAGE } from '@/lib/config'
import { commentSlug, googleCalendarUrl } from '@/lib/invite'
import { Comments } from '@/app/_components/Comments'
import { LiveStage } from '@/app/live/LiveStage'
import { StartTime } from './StartTime'
import { Replays } from '@/app/live/Replays'
import { FollowFooter } from '@/app/_components/FollowFooter'
import { callStills } from '@/lib/calls'

const SITE_URL = 'https://bczyapz.com'

// bczyapz.com/<episode number> and bczyapz.com/<short guest name>.
// A number with a published page goes to it; an upcoming one gets this page:
// thumbnail, guest, time and the live stream. Once it has aired and has a
// YouTube id, the replay replaces the time and stream. A short guest name
// (short_name in the transcript) goes to that guest's episode.
//
// Both go by a temporary redirect, never a permanent one. A browser keeps a
// permanent redirect for good, and a number can move to another episode.
export const dynamicParams = false
export const revalidate = 3600

interface PageProps {
  params: Promise<{ num: string }>
}

export async function generateStaticParams() {
  const nums = new Set<number>()
  for (const ep of await getAllEpisodes()) {
    if (ep.frontmatter.episode) nums.add(ep.frontmatter.episode)
  }
  for (const u of getAllUpcoming()) nums.add(u.episode)
  const names = (await getAllEpisodes()).flatMap((ep) => episodeShortName(ep) ?? [])
  return [...[...nums].map(String), ...new Set(names)].map((num) => ({ num }))
}

async function publishedPath(num: number): Promise<string | null> {
  const episodes = await getAllEpisodes()
  const ep = episodes.find((e) => e.frontmatter.episode === num)
  return ep ? episodeCanonicalPath(ep, episodes) : null
}

function findUpcoming(num: number) {
  return getAllUpcoming().find((u) => u.episode === num) ?? null
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const param = (await params).num
  const num = Number(param)
  const u = Number.isInteger(num) ? findUpcoming(num) : null
  if (!u) return { title: Number.isInteger(num) ? `Ep ${num} - BCZ YapZ` : 'BCZ YapZ' }
  const title = `Ep ${u.episode} - ${u.guest} - BCZ YapZ`
  const description = u.summary || `${u.guest} on BCZ YapZ`
  const image = u.thumbnail ? `${SITE_URL}${u.thumbnail}` : undefined
  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/${u.episode}` },
    openGraph: {
      title,
      description,
      type: 'website',
      url: `${SITE_URL}/${u.episode}`,
      images: image ? [{ url: image, width: 1280, height: 720 }] : [SITE_SHARE_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      creator: '@bettercallzaal',
      images: image ? [image] : [SITE_SHARE_IMAGE.url],
    },
  }
}

const BUTTON = 'inline-flex min-h-[54px] max-sm:min-h-12 items-center rounded-xl px-6 text-[17px] max-sm:text-[16px] font-extrabold transition'
const QUIET = `${BUTTON} bg-[#16243a] text-white hover:bg-[#22334d]`

export default async function EpisodeNumberPage({ params }: PageProps) {
  const param = (await params).num
  if (!/^[1-9]\d*$/.test(param)) {
    const episodes = await getAllEpisodes()
    const named = episodeByShortName(episodes, param)
    if (!named) notFound()
    redirect(episodeCanonicalPath(named, episodes))
  }
  const num = Number(param)

  const path = await publishedPath(num)
  if (path) redirect(path)

  const u = findUpcoming(num)
  if (!u) notFound()

  const youtubeId = u.youtube_video_id
  const episodes = await getAllEpisodes()

  return (
    <main className="bg-[#0a1628] text-white">
      <div className="mx-auto max-w-[1280px] px-5 pt-8 max-sm:pt-5">
        <p className="text-[19px] max-sm:text-[16px] font-bold text-[#f5a623]">Episode {u.episode}</p>
        <h1 className="mt-1 text-balance text-[clamp(42px,10vw,72px)] max-sm:text-[30px] sm:max-lg:text-[56px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-[0.93] tracking-[-0.055em]">
          {u.title}
        </h1>
        <p className="mt-4 text-[21px] max-sm:text-[17px] font-semibold">
          With {u.guest}
          {u.guest_org ? <span className="text-[#f5a623]"> {u.guest_org}</span> : null}
        </p>
      </div>

      <div
        className={`mx-auto mt-8 max-sm:mt-5 grid max-w-[1280px] gap-8 max-sm:gap-5 px-5 ${youtubeId ? '' : 'lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12'}`}
      >
        <div>
          {youtubeId ? (
            <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${youtubeId}`}
                title={`BCZ YapZ episode ${u.episode} with ${u.guest}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          ) : u.thumbnail ? (
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
              <Image
                src={u.thumbnail}
                alt={`BCZ YapZ episode ${u.episode} with ${u.guest}`}
                fill
                priority
                sizes="(min-width: 1024px) 900px, 100vw"
                className="object-cover"
              />
            </div>
          ) : null}
        </div>
        {youtubeId ? null : (
          <div className="grid content-start gap-5">
            <StartTime startsAt={u.starts_at} durationMin={u.duration_min} />
            <div className="grid gap-3">
              <a href={googleCalendarUrl(u)} target="_blank" rel="noopener noreferrer" className={QUIET}>
                Add to Google Calendar
              </a>
              <a href={`/${u.episode}/invite.ics`} className={QUIET}>
                Apple or Outlook
              </a>
            </div>
          </div>
        )}
      </div>

      <div className="mx-auto max-w-[1280px] px-5 pb-16 max-sm:pb-8 pt-8 max-sm:pt-5">
        {u.summary ? <p className="max-w-[38em] text-[19px] max-sm:text-[16px] leading-relaxed text-white/85">{u.summary}</p> : null}
        {u.topics.length > 0 ? (
          <p className="mt-4 text-[17px] max-sm:text-[16px] text-white/70">
            {u.topics.map((t) => t.replace(/-/g, ' ')).join(', ')}
          </p>
        ) : null}
        <div className="mt-7 max-sm:mt-4 flex flex-wrap gap-3">
          <a
            href={youtubeId ? `https://www.youtube.com/watch?v=${youtubeId}` : u.watch_url}
            target="_blank"
            rel="noopener noreferrer"
            className={`${BUTTON} bg-[#f5a623] text-[#0a1628] hover:bg-[#ffbd4a]`}
          >
            {youtubeId ? 'Watch on YouTube' : 'Watch live'}
          </a>
          {u.guest_links.map((entry) => guestLink(entry, u.guest)).map(({ url, label }) => (
            <a key={url} href={url} target="_blank" rel="noopener noreferrer" className={QUIET}>
              {label}
            </a>
          ))}
        </div>
      </div>

      {youtubeId ? null : (
        <section className="px-5 pb-10 max-sm:pb-6">
          <h2 className="mx-auto mb-6 max-sm:mb-4 max-w-[1240px] text-[clamp(32px,7vw,56px)] max-sm:text-[23px] sm:max-lg:text-[38px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-none tracking-[-0.045em]">
            The stream
          </h2>
          <LiveStage />
        </section>
      )}

      <Comments slug={commentSlug(u)} />

      <div className="px-5 pb-20 max-sm:pb-10">
        <Replays episodes={episodes} stills={callStills(episodes)} />
      </div>
      <FollowFooter />
    </main>
  )
}

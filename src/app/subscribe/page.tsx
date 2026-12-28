import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { FollowFooter } from '@/app/_components/FollowFooter'
import { SHOW_COVER } from '@/lib/covers'
import { BCZ_YAPZ_PAGE, SITE_SHARE_IMAGE, GUEST_EMAIL } from '@/lib/config'
import { LiveEmbed } from './LiveEmbed'

const SITE_URL = 'https://bczyapz.com'

export const metadata: Metadata = {
  title: 'Subscribe - BCZ YapZ',
  description:
    'Every way to follow BCZ YapZ - YouTube, RSS, Farcaster, X, and live on Twitch.',
  alternates: { canonical: `${SITE_URL}/subscribe` },
  openGraph: {
    images: [SITE_SHARE_IMAGE],
    title: 'Subscribe to BCZ YapZ',
    description: 'Every way to follow the show.',
    type: 'website',
    url: `${SITE_URL}/subscribe`,
  },
}

interface Channel {
  label: string
  desc: string
  /** Left out while the show is not there yet, so the row is not a link. */
  url?: string
  badge?: string
}

function podcastApp(url: string): Pick<Channel, 'desc' | 'url' | 'badge'> {
  return url
    ? { desc: 'Every episode with sound, in the app.', url }
    : { desc: 'Audio episodes are not there yet.', badge: 'Coming soon.' }
}

const channels: Channel[] = [
  {
    label: 'YouTube',
    desc: 'Full video episodes, posted here first.',
    url: 'https://youtube.com/@bettercallzaal',
  },
  {
    label: 'Apple Podcasts',
    ...podcastApp(BCZ_YAPZ_PAGE.listen.apple),
  },
  {
    label: 'Spotify',
    ...podcastApp(BCZ_YAPZ_PAGE.listen.spotify),
  },
  {
    label: 'RSS feed',
    desc: 'New episodes in any feed reader. No audio in the feed yet, so podcast apps cannot play it.',
    url: `${SITE_URL}/feed.xml`,
  },
  {
    label: 'Twitch',
    desc: 'Watch live when Zaal is streaming an interview.',
    url: 'https://twitch.tv/bettercallzaal',
  },
  {
    label: 'Farcaster',
    desc: 'Follow Zaal. New episodes get cast here too.',
    url: BCZ_YAPZ_PAGE.follow.farcaster.url,
  },
  {
    label: '/zao channel on Farcaster',
    desc: 'The community where most of the guests come from.',
    url: BCZ_YAPZ_PAGE.follow.zaoChannel.url,
  },
  {
    label: 'X',
    desc: 'Cross-posted episode drops.',
    url: BCZ_YAPZ_PAGE.follow.x.url,
  },
]

const LINK = 'text-[#f5a623] underline decoration-2 underline-offset-4 hover:text-white'
const BUTTON = 'inline-flex min-h-[54px] max-sm:min-h-12 items-center gap-3 rounded-xl px-6 text-[17px] max-sm:text-[16px] font-extrabold transition'
const HEADING = 'text-balance text-[clamp(32px,7vw,56px)] max-sm:text-[23px] sm:max-lg:text-[38px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-none tracking-[-0.045em]'

export default function SubscribePage() {
  return (
    <main className="bg-[#0a1628] text-white">
      <section className="mx-auto grid max-w-[1280px] items-center gap-x-14 gap-y-5 px-5 pb-6 pt-4 sm:grid-cols-[230px_minmax(0,1fr)] lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)] lg:py-10">
        <Image
          src={SHOW_COVER}
          alt="BCZ YapZ cover, Zaal laughing"
          width={1000}
          height={1000}
          priority
          sizes="(max-width: 640px) 200px, (max-width: 1024px) 230px, 460px"
          className="aspect-square w-full max-w-[200px] rounded-2xl shadow-[0_18px_60px_rgba(0,0,0,0.5)] sm:max-w-none"
        />
        <div className="min-w-0">
          <h1 className="text-[clamp(58px,15vw,112px)] lg:max-xl:text-[84px] max-sm:text-[32px] sm:max-lg:text-[56px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-[0.9] tracking-[-0.06em]">Subscribe</h1>
          <p className="mt-5 max-w-[24em] text-[19px] max-sm:text-[16px] leading-relaxed text-white/90">
            New BCZ YapZ episodes post here as they are recorded. Pick the channel that fits your habits.
          </p>
          <div className="mt-7 max-sm:mt-4 flex flex-wrap gap-3">
            <Link
              href="https://youtube.com/@bettercallzaal"
              target="_blank"
              rel="noopener noreferrer"
              className={`${BUTTON} bg-[#f5a623] text-[#0a1628] hover:bg-[#ffbd4a]`}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
              </svg>
              Subscribe on YouTube
            </Link>
            <Link href="/feed.xml" prefetch={false} className={`${BUTTON} bg-[#16243a] text-white hover:bg-[#22334d]`}>
              RSS feed
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="channels" className="mx-auto max-w-[1280px] px-5 pt-14 max-sm:pt-8">
        <h2 id="channels" className="text-[17px] max-sm:text-[16px] font-semibold text-white/75">
          Every channel
        </h2>
        <ul className="mt-4 border-t border-white/15">
          {channels.map((c) => {
            const row = (
              <>
                <strong className="text-[clamp(30px,7.4vw,60px)] max-sm:text-[20px] sm:max-lg:text-[38px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-[1.02] tracking-[-0.05em]">
                  {c.label}
                </strong>
                <span className="text-[17px] max-sm:text-[16px] leading-normal text-white/80">
                  {c.desc}
                  {c.badge ? <em className="font-bold not-italic text-[#f5a623]"> {c.badge}</em> : null}
                </span>
              </>
            )
            const grid = 'grid gap-x-10 gap-y-2 py-5 md:grid-cols-[7fr_5fr] md:items-center'
            return (
              <li key={c.label} className="border-b border-white/15">
                {c.url ? (
                  <Link
                    href={c.url}
                    target={c.url.startsWith(SITE_URL) ? undefined : '_blank'}
                    rel={c.url.startsWith(SITE_URL) ? undefined : 'noopener noreferrer'}
                    className={`${grid} transition-colors hover:text-[#f5a623]`}
                  >
                    {row}
                  </Link>
                ) : (
                  <div className={`${grid} [&_strong]:text-white/55`}>{row}</div>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 py-20 max-sm:py-10">
        <div className="mb-7 max-sm:mb-4 flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h2 className={HEADING}>Live on Twitch</h2>
          <Link href="/live" className={`inline-flex min-h-11 items-center text-[17px] max-sm:text-[16px] font-bold ${LINK}`}>
            Open the player with chat
          </Link>
        </div>
        <LiveEmbed />
        <p className="mt-4 text-[16px] text-white/75">
          The player shows the channel&apos;s offline panel when not streaming. It switches to live when Zaal goes on.
        </p>
      </section>

      <section id="guest" className="mx-auto grid max-w-[1280px] scroll-mt-8 gap-8 max-sm:gap-5 px-5 pb-20 max-sm:pb-10 lg:grid-cols-[5fr_7fr] lg:items-center lg:gap-16">
        <Image
          src="/guest/seat-zaal.webp"
          alt="Zaal, laughing on a video call"
          width={520}
          height={650}
          sizes="(max-width: 1024px) 100vw, 500px"
          className="aspect-[5/4] max-sm:aspect-[4/3] h-auto w-full rounded-2xl object-cover object-top max-sm:object-center"
        />
        <div>
          <h2 className={HEADING}>Want to be a guest?</h2>
          <p className="mt-5 max-w-[34em] text-[19px] max-sm:text-[16px] leading-relaxed text-white/85">
            DM Zaal on Farcaster (
            <Link href={BCZ_YAPZ_PAGE.hostFarcaster} target="_blank" rel="noopener noreferrer" className={LINK}>
              @zaal
            </Link>
            ), X (
            <Link href="https://x.com/bettercallzaal" target="_blank" rel="noopener noreferrer" className={LINK}>
              @bettercallzaal
            </Link>
            ), or email{' '}
            <a href={`mailto:${GUEST_EMAIL}?subject=BCZ%20YapZ%20guest`} className={`break-words ${LINK}`}>
              {GUEST_EMAIL}
            </a>
            . If you&apos;re building something he should know about, the door is open.{' '}
            <Link href="/guest" className={LINK}>
              See how it works
            </Link>
            .
          </p>
        </div>
      </section>
      <FollowFooter />
    </main>
  )
}

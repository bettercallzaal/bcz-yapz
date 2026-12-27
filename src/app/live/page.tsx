import type { Metadata } from 'next'
import { SITE_SHARE_IMAGE } from '@/lib/config'
import { FollowFooter } from '@/app/_components/FollowFooter'
import { getLiveSchedule } from '@/lib/upcoming'
import { LiveGuest } from './LiveGuest'
import { LiveStage } from './LiveStage'
import { Replays } from './Replays'
import { callStills } from '@/lib/calls'
import { getAllEpisodes } from '@/lib/episodes'

const SITE_URL = 'https://bczyapz.com'

export const metadata: Metadata = {
  title: 'Live - BCZ YapZ',
  description:
    'Watch BetterCallZaal live on Twitch. Long-form conversations, music-first founders, web3 builders.',
  alternates: { canonical: `${SITE_URL}/live` },
  openGraph: {
    images: [SITE_SHARE_IMAGE],
    title: 'BCZ YapZ - Live',
    description: 'Watch BetterCallZaal live on Twitch.',
    type: 'website',
    url: `${SITE_URL}/live`,
  },
  twitter: {
    images: [SITE_SHARE_IMAGE.url],
    card: 'summary_large_image',
    title: 'BCZ YapZ - Live',
    description: 'Watch BetterCallZaal live on Twitch.',
    creator: '@bettercallzaal',
  },
}

export default async function LivePage() {
  const { upcoming, initial } = getLiveSchedule()
  const episodes = await getAllEpisodes()

  return (
    <main className="bg-[#0a1628] text-white">
      {/* Full width, so cinema mode in LiveStage can grow past the other blocks. */}
      <div className="px-5 pb-16 max-sm:pb-8 pt-8 max-sm:pt-5 lg:pt-10">
        <div className="mx-auto mb-7 max-sm:mb-4 flex max-w-[1240px] flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <h1 className="text-balance text-[clamp(46px,11vw,84px)] max-sm:text-[32px] sm:max-lg:text-[56px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-[0.93] tracking-[-0.055em]">
            Pull up a chair.
          </h1>
          <p className="max-w-[26em] text-[18px] max-sm:text-[16px] leading-relaxed text-white/85">
            BCZ YapZ goes live on{' '}
            <a
              href="https://twitch.tv/bettercallzaal"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#f5a623] underline decoration-2 underline-offset-4 hover:text-white"
            >
              twitch.tv/bettercallzaal
            </a>
            .
          </p>
        </div>

        <div className="mx-auto max-w-[1240px]">
          <LiveGuest upcoming={upcoming} initial={initial} />
        </div>
        <LiveStage />
        <Replays episodes={episodes} stills={callStills(episodes)} />
      </div>
      <FollowFooter />
    </main>
  )
}

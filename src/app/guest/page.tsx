import type { Metadata } from 'next'
import { FollowFooter } from '@/app/_components/FollowFooter'
import { showStats } from '@/lib/archive'
import { GUEST_EMAIL, SITE_URL } from '@/lib/config'
import { episodeCanonicalPath } from '@/lib/episode-path'
import { getAllEpisodes } from '@/lib/episodes'
import { GuestPage, type WallGuest } from './GuestPage'

const TITLE = 'Come on the show - BCZ YapZ'
const DESCRIPTION =
  'Be a guest on BCZ YapZ: a long-form conversation with Zaal about what you are building, live on video.'
const SHARE = {
  url: `${SITE_URL}/guest/share.jpg`,
  width: 1200,
  height: 630,
  alt: 'Zaal on a video call, next to an open seat. Come on the show.',
}

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/guest` },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: 'website',
    url: `${SITE_URL}/guest`,
    images: [SHARE],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [SHARE.url] },
}

export const revalidate = 3600

/** Episodes with a call still in public/guest/wall-N.webp, in the order they appear. */
const WALL = [33, 1, 28, 8, 31, 22, 25, 16, 29, 17, 11, 13, 26, 15, 30, 5, 18, 23, 14, 7, 21, 9, 19, 12]
const SAMPLE = 31

export default async function Page() {
  const episodes = await getAllEpisodes()
  const byNumber = (n: number) => episodes.find((ep) => ep.frontmatter.episode === n)

  const wall: WallGuest[] = WALL.flatMap((n) => {
    const ep = byNumber(n)
    if (!ep) return []
    const { guest, guest_org } = ep.frontmatter
    const org = guest_org === 'SongChainn' ? 'SONGCHAINN' : guest_org
    return [{ episode: n, name: guest, org, href: episodeCanonicalPath(ep, episodes) }]
  })
  const sample = byNumber(SAMPLE)

  return (
    <main>
      <GuestPage
        email={GUEST_EMAIL}
        stats={showStats(episodes)}
        wall={wall}
        transcriptHref={sample ? episodeCanonicalPath(sample, episodes) : '/#archive'}
        videoHref={sample?.frontmatter.youtube_url ?? 'https://youtube.com/@bettercallzaal'}
      />
      <FollowFooter />
    </main>
  )
}

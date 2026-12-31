import type { Metadata } from 'next'
import { FollowFooter } from '@/app/_components/FollowFooter'
import { showStats } from '@/lib/archive'
import { GUEST_EMAIL, GUEST_FORM_ID, SITE_URL } from '@/lib/config'
import { episodeCanonicalPath } from '@/lib/episode-path'
import { getAllEpisodes } from '@/lib/episodes'
import { GuestPage, type WallGuest } from './GuestPage'

const TITLE = 'Come on the show - BCZ YapZ'
const DESCRIPTION =
  'Be a guest on BCZ YapZ, a video interview show. A video call with Zaal, about 20 to 50 minutes, on your story and what you do.'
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

/**
 * The calls on the wall, by picture: public/guest/wall-N.webp, in the order they appear.
 * N is the number the episode had when the picture was made. Seven of them were
 * renumbered by date on 26 Dec 2026 and the picture files kept their names, so
 * those seven are found by their file, not by the number.
 */
const WALL = [33, 1, 28, 8, 31, 22, 25, 16, 29, 17, 11, 13, 26, 15, 30, 5, 18, 23, 14, 7, 21, 9, 19, 12]
const RENUMBERED: Record<number, string> = {
  21: '2026-10-07-danny-p2e-inferno',
  22: '2026-10-30-gigi-lit-studio',
  26: '2026-11-14-retrospect',
  28: '2026-11-17-krem-beats',
  29: '2026-11-21-moses-polyraiders',
  30: '2026-11-22-gneric-vibez',
  31: '2026-11-26-iman-afrikah-songchainn',
}
const SAMPLE = '2026-11-26-iman-afrikah-songchainn'

export default async function Page() {
  const episodes = await getAllEpisodes()
  const byPicture = (n: number) =>
    RENUMBERED[n]
      ? episodes.find((ep) => ep.slug === RENUMBERED[n])
      : episodes.find((ep) => ep.frontmatter.episode === n)

  const wall: WallGuest[] = WALL.flatMap((n) => {
    const ep = byPicture(n)
    if (!ep || !ep.frontmatter.episode) return []
    const { guest, guest_org } = ep.frontmatter
    const org = guest_org === 'SongChainn' ? 'SONGCHAINN' : guest_org
    return [{ episode: ep.frontmatter.episode, picture: n, name: guest, org, href: episodeCanonicalPath(ep, episodes) }]
  })
  const sample = episodes.find((ep) => ep.slug === SAMPLE)

  return (
    <main>
      <GuestPage
        email={GUEST_EMAIL}
        formId={GUEST_FORM_ID}
        stats={showStats(episodes)}
        wall={wall}
        transcriptHref={sample ? episodeCanonicalPath(sample, episodes) : '/#archive'}
        videoHref={sample?.frontmatter.youtube_url ?? 'https://youtube.com/@bettercallzaal'}
      />
      <FollowFooter />
    </main>
  )
}

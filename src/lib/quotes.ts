import type { Episode } from './types'
import { episodeCanonicalPath } from './episode-path'

export interface GuestQuote {
  slug: string
  /** Where the words start in the video. */
  sec: number
  /** Start of the transcript line that holds them, for the link to the words. */
  lineSec: number
  /** Word for word from the transcript. quotes.test.ts checks every one. */
  text: string
}

/** Guests with a full-height still, public/calls/talk-<slug>.webp. The home page opens on these. */
export const OPENING_QUOTES: readonly GuestQuote[] = [
  {
    slug: '2026-11-14-retrospect',
    sec: 1128,
    lineSec: 1127,
    text: "Having a electric drill won't make you build a house, bro. You got to know how to use it.",
  },
  {
    slug: '2026-11-26-iman-afrikah-songchainn',
    sec: 836,
    lineSec: 834,
    text: "People are trading music every night. I'm like, I want this for Africa.",
  },
  {
    slug: '2026-11-17-krem-beats',
    sec: 86,
    lineSec: 84,
    text: 'I was ruining needles and it was like, hey, get this kid a setup so he quits ruining our stuff.',
  },
  {
    slug: '2025-08-22-deepa-grantorb',
    sec: 615,
    lineSec: 607,
    text: 'Nobody wants to write grants. Yeah, nobody looks forward to writing grants.',
  },
]

/** Guests who speak inside the archive. */
export const ARCHIVE_QUOTES: readonly GuestQuote[] = [
  {
    slug: '2026-12-22-aaron-eat',
    sec: 1322,
    lineSec: 1322,
    text: "This is crazy. Grandma, that's not real. That's AI.",
  },
  {
    slug: '2026-11-22-gneric-vibez',
    sec: 542,
    lineSec: 542,
    text: 'Music and fashion go hand in hand.',
  },
  {
    slug: '2026-10-30-gigi-lit-studio',
    sec: 228,
    lineSec: 227,
    text: 'Going to the concerts really felt like my soul was revived.',
  },
  {
    slug: '2026-04-21-hannah-farmdrop',
    sec: 265,
    lineSec: 262,
    text: "If you take a farmer's market and a CSA and they have an online baby, you get farm drop.",
  },
]

export interface OpeningQuote extends GuestQuote {
  guest: string
  org?: string
  episode?: number
  videoId: string
  /** The words in the transcript, on the guest's own page. */
  href: string
}

/** The opening quotes whose episode is still in the catalog and has a video to play. */
export function openingQuotes(episodes: Episode[]): OpeningQuote[] {
  return OPENING_QUOTES.flatMap((quote) => {
    const ep = episodes.find((item) => item.slug === quote.slug)
    const videoId = ep?.frontmatter.youtube_video_id
    if (!ep || !videoId) return []
    return [
      {
        ...quote,
        guest: ep.frontmatter.guest,
        org: ep.frontmatter.guest_org,
        episode: ep.frontmatter.episode,
        videoId,
        href: `${episodeCanonicalPath(ep, episodes)}#t-${quote.lineSec}`,
      },
    ]
  })
}

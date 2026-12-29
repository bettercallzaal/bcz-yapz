import { BCZ_YAPZ_PAGE, SITE_URL } from './config'
import { SHOW_COVER_LARGE } from './covers'
import type { Episode } from './types'

export const FEED_OWNER_NAME = 'Zaal'
export const FEED_OWNER_EMAIL = 'zaalp99@gmail.com'
const PODCAST_COVER = `${SITE_URL}${SHOW_COVER_LARGE}`

export function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/** RFC 822 date, as RSS 2.0 wants for pubDate. Null when the date does not parse. */
export function toRfc822(date: string): string | null {
  const d = new Date(date)
  return Number.isNaN(d.getTime()) ? null : d.toUTCString()
}

function toHms(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }
  return `${m}:${String(s).padStart(2, '0')}`
}

/** Thumbnail paths in frontmatter can be site-relative (/thumbnails/x.jpg). Feeds need absolute URLs. */
function absoluteUrl(url: string): string {
  return url.startsWith('/') ? `${SITE_URL}${url}` : url
}

export function episodeTitle(ep: Episode): string {
  const fm = ep.frontmatter
  const guest = `${fm.guest}${fm.guest_org ? ` (${fm.guest_org})` : ''}`
  return fm.episode ? `Ep ${fm.episode} - ${guest}` : guest
}

function buildItem(ep: Episode): string {
  const fm = ep.frontmatter
  const link = `${SITE_URL}/ep/${ep.slug}`
  const pubDate = ep.displayDate ? toRfc822(ep.displayDate) : null
  const description = fm.summary || `${fm.guest} on ${BCZ_YAPZ_PAGE.title}`
  const durationSec =
    fm.audio_duration_sec ?? (ep.durationMin ? ep.durationMin * 60 : null)

  const lines = [
    `      <title>${escapeXml(episodeTitle(ep))}</title>`,
    `      <link>${escapeXml(link)}</link>`,
    `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
    pubDate ? `      <pubDate>${pubDate}</pubDate>` : null,
    `      <description>${escapeXml(description)}</description>`,
    // Only a real media file in the data gets an enclosure. Never invent one.
    fm.audio_url
      ? `      <enclosure url="${escapeXml(fm.audio_url)}" length="${fm.audio_bytes ?? 0}" type="${escapeXml(fm.audio_mime ?? 'audio/mpeg')}" />`
      : null,
    durationSec ? `      <itunes:duration>${toHms(durationSec)}</itunes:duration>` : null,
    fm.episode ? `      <itunes:episode>${fm.episode}</itunes:episode>` : null,
    `      <itunes:episodeType>full</itunes:episodeType>`,
    `      <itunes:explicit>false</itunes:explicit>`,
    `      <itunes:author>${escapeXml(FEED_OWNER_NAME)}</itunes:author>`,
    `      <itunes:summary>${escapeXml(description)}</itunes:summary>`,
    ep.thumbnailUrl
      ? `      <itunes:image href="${escapeXml(absoluteUrl(ep.thumbnailUrl))}" />`
      : null,
  ].filter((line): line is string => line !== null)

  return `    <item>\n${lines.join('\n')}\n    </item>`
}

/**
 * The podcast RSS 2.0 feed. One item per episode, in the order given
 * (getAllEpisodes already sorts newest first).
 */
export function buildFeedXml(episodes: Episode[], now: Date = new Date()): string {
  const nowRfc = now.toUTCString()
  const items = episodes.map(buildItem).join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
     xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd"
     xmlns:content="http://purl.org/rss/1.0/modules/content/"
     xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(BCZ_YAPZ_PAGE.title)}</title>
    <link>${SITE_URL}</link>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
    <description>${escapeXml(BCZ_YAPZ_PAGE.tagline)}</description>
    <language>en-us</language>
    <copyright>(c) ${now.getUTCFullYear()} ${escapeXml(FEED_OWNER_NAME)}</copyright>
    <lastBuildDate>${nowRfc}</lastBuildDate>
    <generator>Next.js + bczyapz.com</generator>
    <itunes:author>${escapeXml(FEED_OWNER_NAME)}</itunes:author>
    <itunes:summary>${escapeXml(BCZ_YAPZ_PAGE.tagline)}</itunes:summary>
    <itunes:owner>
      <itunes:name>${escapeXml(FEED_OWNER_NAME)}</itunes:name>
      <itunes:email>${escapeXml(FEED_OWNER_EMAIL)}</itunes:email>
    </itunes:owner>
    <itunes:explicit>false</itunes:explicit>
    <itunes:image href="${PODCAST_COVER}" />
    <itunes:category text="Technology" />
    <itunes:category text="Music">
      <itunes:category text="Music Interviews" />
    </itunes:category>
    <itunes:type>episodic</itunes:type>
${items}
  </channel>
</rss>`
}

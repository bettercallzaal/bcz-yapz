import { callStills, FACE_AT } from './calls'
import type { Chapter } from './chapters'
import { episodeCover, NAME_COVER } from './covers'
import { episodeCanonicalPath } from './episode-path'
import type { Track } from './listen'
import { longDate } from './long-date'
import { parseTranscript } from './transcript'
import type { Episode } from './types'
import { talkShape, voiceLines, type TalkShape, type VoiceLine } from './voices'

export interface TalkChapter {
  sec: number
  title: string
}

/** Everything the player needs, plain data so it can go to the browser. */
export interface PlayData {
  slug: string
  href: string
  guest: string
  org?: string
  facts: string
  /** Square, for listening. */
  cover: string
  faceAt: string
  chapters: TalkChapter[]
  lines: VoiceLine[]
  /** A person has checked the transcript. Until then the page says it may have mistakes. */
  checked: boolean
  shape: TalkShape
  lengthSec: number
  video: { id: string; url: string; end: number | null } | null
  /** A video page we can link to but not play here. */
  watchUrl: string | null
  /** Set once the episode has sound of its own. */
  track: Track | null
}

function toSec(ts: string): number {
  return ts.split(':').reduce((sum, part) => sum * 60 + Number(part), 0)
}

function lengthOf({ frontmatter: fm, durationMin }: Episode): number {
  return fm.audio_duration_sec ?? fm.youtube_duration_sec ?? (durationMin ?? 0) * 60
}

/** Its own cover, else the guest on the call, else the video's picture, else the show's name. */
function squareFor(ep: Episode, still: string | undefined): string {
  const picture = ep.thumbnailUrl.endsWith('/default.jpg') ? NAME_COVER : ep.thumbnailUrl
  return episodeCover(ep.slug) ?? still ?? picture
}

function trackOf(ep: Episode, episodes: Episode[], still: string | undefined, shape: TalkShape): Track | null {
  const { audio_url: audioUrl, guest, guest_org: org } = ep.frontmatter
  if (!audioUrl) return null
  return {
    slug: ep.slug,
    href: episodeCanonicalPath(ep, episodes),
    guest,
    org,
    audioUrl,
    cover: squareFor(ep, still),
    lengthSec: lengthOf(ep),
    shape,
  }
}

export function playData(ep: Episode, episodes: Episode[], chapters: Chapter[] | null = null): PlayData {
  const fm = ep.frontmatter
  const lines = voiceLines(parseTranscript(ep.slug)?.paragraphs ?? [], fm.guest)
  const lengthSec = lengthOf(ep)
  const shape = talkShape(lines, lengthSec, 110)
  const still = callStills([ep])[ep.slug]
  return {
    slug: ep.slug,
    href: episodeCanonicalPath(ep, episodes),
    guest: fm.guest,
    org: fm.guest_org,
    facts: [
      fm.episode ? `Episode ${fm.episode}` : null,
      longDate(ep.displayDate),
      ep.durationMin ? `${ep.durationMin} min` : null,
    ]
      .filter(Boolean)
      .join(', '),
    cover: squareFor(ep, still),
    faceAt: episodeCover(ep.slug) ? '' : (FACE_AT[ep.slug] ?? ''),
    chapters: (chapters ?? []).map((c) => ({ sec: toSec(c.timestamp), title: c.title })),
    lines,
    checked: fm.status === 'checked',
    shape,
    lengthSec,
    video: fm.youtube_video_id
      ? {
          id: fm.youtube_video_id,
          url: fm.youtube_url ?? `https://www.youtube.com/watch?v=${fm.youtube_video_id}`,
          end: fm.youtube_duration_sec ?? null,
        }
      : null,
    watchUrl: fm.youtube_url ?? null,
    track: trackOf(ep, episodes, still, shape),
  }
}

export interface RowData {
  shape: TalkShape
  track: Track | null
  cover: string
  /** Where the face is, when the cover is a wide still cut square. */
  faceAt: string
}

/** The list needs only the shape of each talk, and its sound when it has one. */
export function rowData(episodes: Episode[]): Record<string, RowData> {
  const stills = callStills(episodes)
  return Object.fromEntries(
    episodes.map((ep) => {
      const lines = voiceLines(parseTranscript(ep.slug)?.paragraphs ?? [], ep.frontmatter.guest)
      const shape = talkShape(lines, lengthOf(ep), 44)
      return [ep.slug, { shape, track: trackOf(ep, episodes, stills[ep.slug], shape), cover: squareFor(ep, stills[ep.slug]), faceAt: episodeCover(ep.slug) ? '' : (FACE_AT[ep.slug] ?? '') }]
    })
  )
}

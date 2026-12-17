import { SITE_URL } from './config'
import type { Episode } from './types'

const NUMBER_PARAM = /^[1-9]\d*$/
const EP_LABEL = /^Ep ([1-9]\d*)$/

/** Public path for an episode. The number in frontmatter is the identity. */
export function episodeCanonicalPath(episode: Episode): string {
  const n = episode.frontmatter.episode
  if (typeof n === 'number') return `/ep/${n}`
  return `/ep/${episode.slug}`
}

/**
 * RSS `<guid>` and `<link>` stay on the descriptive slug. `feed.ts` emits
 * this exact string. Podcast clients treat it as the episode identifier.
 */
export function rssPermalink(episode: Episode): string {
  return `${SITE_URL}/ep/${episode.slug}`
}

export function episodeStaticParams(episodes: Episode[]): { slug: string }[] {
  const params: { slug: string }[] = []
  for (const episode of episodes) {
    params.push({ slug: episode.slug })
    const n = episode.frontmatter.episode
    if (typeof n === 'number') params.push({ slug: String(n) })
  }
  return params
}

export type ResolvedEpisode =
  | { type: 'episode'; episode: Episode; canonicalPath: string }
  | { type: 'redirect'; episode: Episode; to: string }
  | { type: 'missing' }

export function resolveEpisodeParam(episodes: Episode[], param: string): ResolvedEpisode {
  if (NUMBER_PARAM.test(param)) {
    const n = Number(param)
    const matches = episodes.filter((episode) => episode.frontmatter.episode === n)
    if (matches.length !== 1) return { type: 'missing' }
    const episode = matches[0]
    return { type: 'episode', episode, canonicalPath: episodeCanonicalPath(episode) }
  }

  const episode = episodes.find((item) => item.slug === param)
  if (!episode) return { type: 'missing' }
  const canonicalPath = episodeCanonicalPath(episode)
  if (canonicalPath !== `/ep/${param}`) {
    return { type: 'redirect', episode, to: canonicalPath }
  }
  return { type: 'episode', episode, canonicalPath }
}

/** Search hits keep the transcript timestamp and point at the numbered path. */
export function searchHitHref(hit: { slug: string; ep: string }, startSec: number): string {
  const match = EP_LABEL.exec(hit.ep)
  const path = match ? `/ep/${match[1]}` : `/ep/${hit.slug}`
  return `${path}#t-${startSec}`
}

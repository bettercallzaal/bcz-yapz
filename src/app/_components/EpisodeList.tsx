'use client'

import { useMemo, useState } from 'react'
import type { Episode } from '@/lib/types'
import type { Chapter } from '@/lib/chapters'
import { EpisodeListCard } from './EpisodeListCard'
import { SearchBox } from './SearchBox'
import { TopicChips } from './TopicChips'
import { useArchiveParam } from './useArchiveParam'
import { matchesGuest, sharedTopics } from '@/lib/archive'
import { episodeCanonicalPath } from '@/lib/episode-path'

/** With the wide cards this fills five whole rows of three. */
/** At least this many show at first, then up to the end of that row. */
const AT_LEAST = 12
const COLUMNS = 3
const NONE: Record<string, string> = {}

interface EpisodeListProps {
  episodes: Episode[]
  featuredSlug?: string
  chaptersBySlug: Record<string, Chapter[] | null>
  /** Picture of the guest on the call, by slug. */
  stills?: Record<string, string>
  /** What a guest said, by slug. */
  quotes?: Record<string, string>
}

export function EpisodeList({
  episodes,
  chaptersBySlug,
  featuredSlug,
  stills = NONE,
  quotes = NONE,
}: EpisodeListProps) {
  const [all, setAll] = useState(false)
  const [topic, setActiveTopic] = useArchiveParam('topic')
  const activeTopic = topic || null
  const [guestQuery, setGuestQuery] = useArchiveParam('guest')

  // Only topics two or more episodes share; one-off tags made the chips thin.
  const { topTopics, topicCounts } = useMemo(() => {
    const shared = sharedTopics(episodes)
    return { topTopics: shared.map(([t]) => t), topicCounts: Object.fromEntries(shared) }
  }, [episodes])

  const filtered = useMemo(
    () =>
      episodes.filter(
        (ep) =>
          (!activeTopic || ep.frontmatter.topics.includes(activeTopic)) &&
          matchesGuest(ep, guestQuery)
      ),
    [episodes, activeTopic, guestQuery]
  )
  const isFiltered = Boolean(activeTopic) || guestQuery.trim() !== ''

  // A quote takes two columns. One that would not fit in its row stays a plain card, so numbers never run out of order.
  const wide = new Set<string>()
  let cell = 0
  let first = filtered.length
  for (const [i, { slug }] of (isFiltered ? [] : filtered).entries()) {
    if (quotes[slug] && cell % COLUMNS < COLUMNS - 1) {
      wide.add(slug)
      cell++
    }
    cell++
    if (first === filtered.length && i + 1 >= AT_LEAST && cell % COLUMNS === 0) first = i + 1
  }

  const short = !isFiltered && !all && filtered.length > first

  return (
    <section className="mx-auto max-w-[1280px] px-5 pb-20 max-sm:pb-10 pt-6 max-sm:pt-4 text-white">
      <div className="relative z-[5] mb-3.5 grid gap-2.5 sm:grid-cols-[1fr_280px]">
        <SearchBox />
        <label>
          <span className="sr-only">Filter by guest or project</span>
          <input
            type="search"
            value={guestQuery}
            onChange={(e) => setGuestQuery(e.target.value)}
            placeholder="Guest or project"
            className="h-14 w-full rounded-xl border border-white/15 bg-[#16243a] px-[18px] text-base font-medium text-white placeholder:text-white/60 focus:border-[#f5a623] focus:outline-none"
          />
        </label>
      </div>
      <TopicChips
        topics={topTopics}
        active={activeTopic}
        onSelect={setActiveTopic}
        counts={topicCounts}
        totalEpisodes={episodes.length}
      />
      <p role="status" className={isFiltered ? 'mt-4 flex flex-wrap items-center gap-x-5 text-[18px] max-sm:text-[16px] font-semibold' : 'sr-only'}>
        {filtered.length === 0
          ? 'Nobody matches that yet. Try another name or topic.'
          : `${filtered.length} of ${episodes.length} episodes`}
        {isFiltered ? (
          <button
            type="button"
            className="min-h-11 cursor-pointer text-[#f5a623]"
            onClick={() => {
              setActiveTopic(null)
              setGuestQuery(null)
            }}
          >
            Show everyone
          </button>
        ) : null}
      </p>
      <ul className="mt-6 max-sm:mt-4 grid gap-x-[18px] gap-y-9 max-sm:gap-y-6 sm:max-lg:grid-flow-dense sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-5 lg:gap-y-10">
        {filtered.map((episode, i) => {
          const quote = wide.has(episode.slug) ? quotes[episode.slug] : undefined
          return (
            // The rest stay in the page, so search engines and "find in page" still reach them.
            <li key={episode.slug} className={`min-w-0 ${quote ? 'sm:col-span-2' : ''}`} hidden={short && i >= first}>
              <EpisodeListCard
                episode={episode}
                href={episodeCanonicalPath(episode, episodes)}
                hideSummary={!isFiltered && episode.slug === featuredSlug}
                chapters={chaptersBySlug[episode.slug] ?? null}
                still={stills[episode.slug]}
                quote={quote}
              />
            </li>
          )
        })}
      </ul>
      {short ? (
        <button type="button" className="mx-auto mt-10 max-sm:mt-6 flex min-h-[54px] max-sm:min-h-12 cursor-pointer items-center rounded-xl bg-[#f5a623] px-7 text-[17px] max-sm:text-[16px] font-extrabold text-[#0a1628] transition hover:brightness-110" onClick={() => setAll(true)}>
          Show all {episodes.length} episodes
        </button>
      ) : null}
    </section>
  )
}

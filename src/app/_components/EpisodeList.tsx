'use client'

import { useMemo, useState } from 'react'
import type { Episode } from '@/lib/types'
import type { Chapter } from '@/lib/chapters'
import type { RowData } from '@/lib/play-data'
import { EpisodeListCard } from './EpisodeListCard'
import { SearchBox } from './SearchBox'
import { TopicChips } from './TopicChips'
import { useArchiveParam } from './useArchiveParam'
import { matchesGuest, sharedTopics } from '@/lib/archive'
import { episodeCanonicalPath } from '@/lib/episode-path'

/** This many show at first. */
const FIRST = 10
const NONE: Record<string, string> = {}
const NO_ROWS: Record<string, RowData> = {}

interface EpisodeListProps {
  episodes: Episode[]
  featuredSlug?: string
  chaptersBySlug: Record<string, Chapter[] | null>
  /** Picture of the guest on the call, by slug. */
  stills?: Record<string, string>
  /** What a guest said, by slug. */
  quotes?: Record<string, string>
  /** The shape of each talk, and its sound when it has one. */
  rows?: Record<string, RowData>
}

export function EpisodeList({
  episodes,
  chaptersBySlug,
  featuredSlug,
  stills = NONE,
  quotes = NONE,
  rows = NO_ROWS,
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

  const short = !isFiltered && !all && filtered.length > FIRST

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
      <ul className="mt-3">
        {filtered.map((episode, i) => (
          // The rest stay in the page, so search engines and "find in page" still reach them.
          <li key={episode.slug} hidden={short && i >= FIRST}>
            <EpisodeListCard
              episode={episode}
              href={episodeCanonicalPath(episode, episodes)}
              hideSummary={!isFiltered && episode.slug === featuredSlug}
              chapters={chaptersBySlug[episode.slug] ?? null}
              still={stills[episode.slug]}
              quote={isFiltered ? undefined : quotes[episode.slug]}
              row={rows[episode.slug]}
            />
          </li>
        ))}
      </ul>
      {short ? (
        <button type="button" className="mx-auto mt-10 max-sm:mt-6 flex min-h-[54px] max-sm:min-h-12 cursor-pointer items-center rounded-xl bg-[#f5a623] px-7 text-[17px] max-sm:text-[16px] font-extrabold text-[#0a1628] transition hover:brightness-110" onClick={() => setAll(true)}>
          Show all {episodes.length} episodes
        </button>
      ) : null}
    </section>
  )
}

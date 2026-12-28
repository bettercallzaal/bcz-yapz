import Image from 'next/image'
import Link from 'next/link'
import type { Episode } from '@/lib/types'
import type { Chapter } from '@/lib/chapters'
import type { RowData } from '@/lib/play-data'
import { longDate } from '@/lib/long-date'
import { RowPlay, RowShape } from './player/RowPlay'

interface EpisodeListCardProps {
  hideSummary?: boolean
  episode: Episode
  /** Canonical path, worked out by the list that has the whole catalog. */
  href: string
  chapters: Chapter[] | null
  /** The guest on the call. Without one the cover shows, whole. */
  still?: string
  /** Something they said, word for word. It takes the place of the summary. */
  quote?: string
  row?: RowData
}

/** One episode in the podcast list: who, what about, how long, and a way to play it. */
export function EpisodeListCard({ episode, href, chapters, hideSummary, still, quote, row }: EpisodeListCardProps) {
  const { frontmatter, hasYoutube, thumbnailUrl, displayDate, durationMin } = episode
  const { episode: number, guest, guest_org: org, summary } = frontmatter
  const facts = [
    number ? `Episode ${number}` : null,
    longDate(displayDate),
    durationMin ? `${durationMin} min` : null,
    chapters?.length ? `${chapters.length} chapters` : null,
    hasYoutube ? null : 'video not posted yet',
  ].filter(Boolean)

  return (
    <article className="flex items-center gap-4 border-b border-white/12 py-4 text-white sm:gap-7 sm:py-5">
      <Link href={href} className="group flex min-w-0 flex-1 items-center gap-4 sm:gap-7">
        <div className="relative h-[76px] w-[76px] shrink-0 self-start overflow-hidden rounded-xl bg-black sm:h-[118px] sm:w-[118px] sm:self-center">
          <Image
            src={row?.cover ?? still ?? thumbnailUrl}
            alt=""
            fill
            sizes="(max-width: 640px) 140px, 210px"
            className={`object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none ${row?.faceAt ?? ''}`}
          />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-[19px] font-extrabold leading-tight tracking-[-0.03em] [overflow-wrap:anywhere] group-hover:text-[#f5a623] sm:text-[26px]">
            {guest}
            {org ? <em className="font-bold not-italic text-[#f5a623]"> {org}</em> : null}
          </h3>
          {quote ? (
            <q className="mt-1.5 line-clamp-3 max-w-[40em] text-[16px] font-semibold leading-snug text-white sm:line-clamp-2 sm:text-[18px]">{quote}</q>
          ) : !hideSummary && summary ? (
            <p className="mt-1.5 line-clamp-2 max-w-[44em] text-[15px] leading-normal text-white/80 sm:text-[16px]">{summary}</p>
          ) : null}
          <small className="mt-1.5 block text-[14px] text-white/70">{facts.join(', ')}</small>
        </div>
        {row ? (
          <div className="w-[200px] shrink-0 max-lg:hidden xl:w-[260px]">
            <RowShape slug={episode.slug} shape={row.shape} />
          </div>
        ) : null}
      </Link>
      {hasYoutube || row?.track ? <RowPlay slug={episode.slug} track={row?.track ?? null} guest={guest} href={href} /> : null}
    </article>
  )
}

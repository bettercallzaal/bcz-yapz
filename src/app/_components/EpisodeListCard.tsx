import Image from 'next/image'
import Link from 'next/link'
import type { Episode } from '@/lib/types'
import type { Chapter } from '@/lib/chapters'
import { longDate } from '@/lib/long-date'

interface EpisodeListCardProps {
  hideSummary?: boolean
  episode: Episode
  /** Canonical path, worked out by the list that has the whole catalog. */
  href: string
  chapters: Chapter[] | null
  /** The guest on the call. Without one the cover shows, whole. */
  still?: string
  /** Something they said, word for word. The card turns wide to hold it. */
  quote?: string
}

export function EpisodeListCard({ episode, href, chapters, hideSummary, still, quote }: EpisodeListCardProps) {
  const { frontmatter, hasYoutube, thumbnailUrl, displayDate, durationMin } = episode
  const { episode: number, guest, guest_org: org, summary } = frontmatter
  const facts = [
    number && !still ? `Episode ${number}` : null,
    longDate(displayDate),
    durationMin ? `${durationMin} min` : null,
    chapters?.length ? `${chapters.length} chapters` : null,
    hasYoutube ? null : 'video not posted yet',
  ].filter(Boolean)

  return (
    <Link href={href} className={`group flex h-full flex-col text-white ${quote ? 'overflow-hidden rounded-[14px] bg-[#16243a] sm:flex-row' : ''}`}>
      <div className={`relative aspect-video overflow-hidden bg-black ${quote ? 'sm:aspect-auto sm:min-h-[250px] sm:flex-[0_0_50%]' : 'rounded-[14px]'}`}>
        <Image src={still ?? thumbnailUrl} alt="" fill sizes="(max-width: 640px) 100vw, 420px" className="object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none" />
        {number && still ? <i className="absolute left-3 top-2 text-[30px] max-sm:text-[22px] font-bold not-italic leading-none text-white text-shadow-lg [font-family:var(--font-plate)]">{number}</i> : null}
      </div>
      <div className={quote ? 'flex flex-1 flex-col justify-center p-5 sm:px-7' : 'pt-3'}>
        {quote ? <q className="mb-4 block text-balance text-[30px] max-sm:text-[22px] font-extrabold leading-[1.08] tracking-[-0.04em] [quotes:none] lg:text-[35px]">{quote}</q> : null}
        <h3 className={`font-extrabold leading-tight group-hover:text-[#f5a623] ${quote ? 'text-[20px] max-sm:text-[17px] tracking-[-0.02em]' : 'text-[27px] max-sm:text-[19px] tracking-[-0.035em]'}`}>
          {guest}
          {org ? <em className="text-[18px] max-sm:text-[16px] font-semibold not-italic tracking-normal text-[#f5a623]"> {org}</em> : null}
        </h3>
        {!quote && !hideSummary && summary ? <p className="mt-1.5 line-clamp-2 leading-normal text-white/80">{summary}</p> : null}
        <small className="mt-2 block text-[14px] text-white/70">{facts.join(', ')}</small>
      </div>
    </Link>
  )
}

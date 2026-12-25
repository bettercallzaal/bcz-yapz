import Link from 'next/link'
import { ZABAL_RECORDINGS, ZABAL_RECORDINGS_URL } from '@/lib/zabal-gamez'

/** The ZABAL Gamez workshops, each opening its video on The ZAO's YouTube. */
export function ZabalGamezList() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-0">
      <p className="text-sm text-white/60">
        Workshops from ZABAL Gamez, Season 1. {ZABAL_RECORDINGS.length} videos.{' '}
        <Link
          href={ZABAL_RECORDINGS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#f5a623] hover:underline"
        >
          All recordings and transcripts
        </Link>
      </p>
      <ul className="mt-5 space-y-3">
        {ZABAL_RECORDINGS.map((r) => (
          <li key={r.url} className="rounded-lg border border-white/10 bg-white/[0.04] p-5">
            <div className="text-xs text-white/55">
              {r.guest ? `${r.date} - ${r.guest}` : r.date}
            </div>
            <Link
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block font-semibold text-[#f5a623] hover:underline"
            >
              {r.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

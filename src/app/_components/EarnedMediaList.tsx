import Link from 'next/link'
import { newestFirst } from '@/lib/archive'
import { APPEARANCES } from '@/lib/media'

/** Zaal as the guest on other people's shows. Links go to the other show's own page. */
export function EarnedMediaList() {
  const items = newestFirst(APPEARANCES)
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-0">
      <p className="text-sm text-white/60">
        Zaal as the guest on other shows. {items.length} so far.{' '}
        <Link href="/media" className="text-gold underline">Full media directory</Link>
      </p>
      <ul className="mt-5 space-y-3">
        {items.map((a) => (
          <li key={a.url} className="rounded-lg border border-white/10 bg-white/[0.04] p-5">
            <div className="text-xs text-white/55">
              {a.date} - {a.show}
            </div>
            <Link
              href={a.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block font-semibold text-[#f5a623] hover:underline"
            >
              {a.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

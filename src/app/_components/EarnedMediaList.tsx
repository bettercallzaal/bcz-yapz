import Link from 'next/link'
import { newestFirst } from '@/lib/archive'
import { longDate } from '@/lib/long-date'
import { APPEARANCES } from '@/lib/media'

/** Zaal as the guest on other people's shows. Links go to the other show's own page. */
export function EarnedMediaList() {
  const items = newestFirst(APPEARANCES)
  return (
    <div className="mx-auto max-w-[1280px] px-5 pb-20 max-sm:pb-10 pt-8 max-sm:pt-5">
      <p className="text-[18px] max-sm:text-[16px] text-white/80">
        Zaal as the guest on other shows. {items.length} so far.
      </p>
      <ul className="mt-6 max-sm:mt-4 border-t border-white/15">
        {items.map((a) => (
          <li key={a.url} className="border-b border-white/15">
            <Link
              href={a.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group block py-6 max-sm:py-4"
            >
              <span className="block text-[17px] max-sm:text-[16px] font-bold text-[#f5a623]">{a.show}</span>
              <strong className="mt-1 block text-balance text-[clamp(25px,5.6vw,40px)] max-sm:text-[18px] font-extrabold leading-[1.06] tracking-[-0.04em] group-hover:text-[#f5a623]">
                {a.title}
              </strong>
              <span className="mt-2 block text-[15px] text-white/70">{longDate(a.date) ?? a.date}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

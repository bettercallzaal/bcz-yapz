import Link from 'next/link'
import { BCZ_YAPZ_PAGE } from '@/lib/config'
import { TakeDown } from './TakeDown'

const SHOW = [
  ['Episodes', '/#archive'],
  ['Guests', '/guests'],
  ['Topics', '/topics'],
  ['ZAO CreatorZ', '/creatorz'],
  ['Live', '/live'],
] as const

const MORE = [
  ['About', '/about'],
  ['Subscribe', '/subscribe'],
  ['Media', '/media'],
  ['Press', '/press'],
  ['RSS', '/feed.xml'],
] as const

const LIST = 'text-[17px] max-sm:text-[16px] font-semibold text-white/85'
const LINK = 'inline-flex min-h-11 items-center hover:text-[#f5a623]'

export function FollowFooter() {
  const { follow } = BCZ_YAPZ_PAGE
  const people = [
    ['YouTube', follow.youtube.url],
    [`X ${follow.x.handle}`, follow.x.url],
    [`Farcaster ${follow.farcaster.handle}`, follow.farcaster.url],
    [`Farcaster ${follow.zaoChannel.handle}`, follow.zaoChannel.url],
    [follow.zaoSite.label, follow.zaoSite.url],
  ] as const

  return (
    <footer className="bg-[#0a1628] px-5 pb-12 max-sm:pb-7 text-white">
      <div className="mx-auto grid max-w-[1240px] gap-10 max-sm:gap-6 border-t border-white/15 pt-12 max-sm:pt-7 lg:grid-cols-[5fr_7fr]">
        <div>
          <p className="text-[clamp(36px,8vw,60px)] max-sm:text-[24px] sm:max-lg:text-[44px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-[0.96] tracking-[-0.05em]">
            The other seat is open.
          </p>
          <Link
            href="/guest"
            className="mt-6 max-sm:mt-4 inline-flex min-h-[54px] max-sm:min-h-12 items-center rounded-xl bg-[#f5a623] px-6 text-[17px] max-sm:text-[16px] font-extrabold text-[#0a1628] transition hover:bg-[#ffbd4a]"
          >
            Come on the show
          </Link>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-8 max-sm:gap-y-5 sm:grid-cols-3">
          <ul className={LIST}>
            {SHOW.map(([label, href]) => (
              <li key={href}>
                {/* A plain link for the archive, for the reason given in SiteNav. */}
                {href.startsWith('/#') ? (
                  <a href={href} className={LINK}>
                    {label}
                  </a>
                ) : (
                  <Link href={href} className={LINK}>
                    {label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
          <ul className={LIST}>
            {MORE.map(([label, href]) => (
              <li key={href}>
                <Link href={href} prefetch={false} className={LINK}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className={LIST}>
            {people.map(([label, href]) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noopener noreferrer" className={LINK}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <TakeDown />
      <p className="mx-auto mt-8 max-sm:mt-6 max-w-[1240px] text-[15px] text-white/65">
        BCZ YapZ is a long-form interview show, hosted by Zaal. The ZAO presents.
      </p>
    </footer>
  )
}

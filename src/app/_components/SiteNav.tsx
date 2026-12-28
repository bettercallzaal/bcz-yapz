import Image from 'next/image'
import Link from 'next/link'
import { PhoneMenu } from './PhoneMenu'

// Home links are plain links, not router links. They open the first archive tab,
// so #search is never hidden, and they drop filters: after landing on /?topic=x
// the router treats a link to / as that same filtered address.
const HOME = '/'

const LINKS = [
  ['Live', '/live'],
  ['Search', '/#search'],
  ['Episodes', '/#archive'],
  ['Guests', '/guests'],
  ['Topics', '/topics'],
  ['Subscribe', '/subscribe'],
] as const

const PHONE_ONLY = [
  ['Come on the show', '/guest'],
  ['Media', '/media'],
  ['About', '/about'],
] as const

function NavLink({ label, href, className }: { label: string; href: string; className: string }) {
  return href.startsWith('/#') ? (
    <a href={href} className={className}>
      {label}
    </a>
  ) : (
    <Link href={href} className={className}>
      {label}
    </Link>
  )
}

const LINK_CLASS = 'shrink-0 py-3 text-white/85 hover:text-[#f5a623]'

/** One row on every screen. A phone gets Live and a menu, a wider screen gets every link. */
export function SiteNav() {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only text-[#f5a623] focus:not-sr-only focus:block focus:p-3"
      >
        Skip to content
      </a>
      <nav aria-label="Primary" className="relative z-20 bg-[#0a1628] px-5 text-[16px] font-semibold">
        <div className="mx-auto flex max-w-[1240px] items-center gap-x-5 md:gap-x-7">
          <a href={HOME} className="mr-auto shrink-0 py-2">
            <Image src="/covers/name.jpg" alt="BCZ YapZ home" width={96} height={96} priority className="h-11 w-11 rounded-lg sm:h-12 sm:w-12" />
          </a>
          {LINKS.map(([label, href]) => (
            <NavLink
              key={href}
              label={label}
              href={href}
              className={`${LINK_CLASS} ${href === '/live' ? '' : 'max-sm:hidden'}`}
            />
          ))}
          <PhoneMenu>
            {[...LINKS.filter(([, href]) => href !== '/live'), ...PHONE_ONLY].map(([label, href]) => (
              <NavLink key={href} label={label} href={href} className="flex min-h-11 items-center hover:text-[#f5a623]" />
            ))}
          </PhoneMenu>
        </div>
      </nav>
    </>
  )
}

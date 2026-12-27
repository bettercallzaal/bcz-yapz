import Link from 'next/link'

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

const LINK_CLASS = 'shrink-0 py-3 text-white/85 hover:text-[#f5a623]'

export function SiteNav() {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only text-[#f5a623] focus:not-sr-only focus:block focus:p-3"
      >
        Skip to content
      </a>
      <nav aria-label="Primary" className="relative z-10 bg-[#0a1628] px-5 text-[16px] font-semibold">
        <div className="mx-auto flex max-w-[1240px] items-center gap-x-5 overflow-x-auto [scrollbar-width:none] md:gap-x-7">
          <a href={HOME} className="mr-auto shrink-0 py-3 text-[20px] font-extrabold tracking-tight text-[#f5a623]">
            BCZ YapZ
          </a>
          {LINKS.map(([label, href]) =>
            href.startsWith('/#') ? (
              <a key={href} href={href} className={LINK_CLASS}>
                {label}
              </a>
            ) : (
              <Link key={href} href={href} className={LINK_CLASS}>
                {label}
              </Link>
            )
          )}
        </div>
      </nav>
    </>
  )
}

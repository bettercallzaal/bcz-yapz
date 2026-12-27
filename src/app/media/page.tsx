import type { Metadata } from 'next'
import { SITE_SHARE_IMAGE } from '@/lib/config'
import Link from 'next/link'
import { FollowFooter } from '../_components/FollowFooter'
import { getAllEpisodes } from '@/lib/episodes'
import { episodeCanonicalPath } from '@/lib/episode-path'
import { longDate } from '@/lib/long-date'
import { APPEARANCES, MEDIA_CHECKED_ON, MEDIA_GROUPS } from '@/lib/media'

export const revalidate = 3600

const SITE_URL = 'https://bczyapz.com'

export const metadata: Metadata = {
  title: 'Media and links - BCZ YapZ',
  description:
    'Every BCZ YapZ episode, where Zaal and The ZAO publish, and appearances on other shows. One page of checked links.',
  alternates: { canonical: `${SITE_URL}/media` },
  openGraph: {
    images: [SITE_SHARE_IMAGE],
    title: 'BCZ YapZ media and links',
    description:
      'Every episode, every channel, and appearances on other shows.',
    url: `${SITE_URL}/media`,
    type: 'website',
  },
}

export default async function MediaPage() {
  const episodes = await getAllEpisodes()

  return (
    <main className="bg-[#0a1628] text-white">
      <div className="mx-auto max-w-[1280px] px-5 pb-14 pt-12">
        <h1 className="text-balance text-[clamp(46px,11vw,104px)] font-extrabold leading-[0.93] tracking-[-0.055em]">Zaal, everywhere.</h1>
        <p className="mt-6 max-w-[34em] text-[19px] leading-relaxed text-white/85">
          Talks on other people&apos;s shows, every channel, and every BCZ YapZ episode. Links last checked{' '}
          {longDate(MEDIA_CHECKED_ON)}.
        </p>
      </div>

      <section className="mx-auto max-w-[1280px] px-5 pb-16">
        <h2 className="text-[clamp(32px,7vw,56px)] font-extrabold leading-none tracking-[-0.045em]">In the guest seat</h2>
        <ul className="mt-7 grid gap-x-5 gap-y-9 lg:grid-cols-3">
          {APPEARANCES.map((a) => (
            <li key={a.url}>
              <a href={a.url} target="_blank" rel="noopener noreferrer" className="group block">
                <span className="block text-[16px] font-semibold text-[#f5a623]">{a.show}</span>
                <strong className="mt-2 block text-balance text-[clamp(26px,6vw,34px)] font-extrabold leading-[1.08] tracking-[-0.04em] group-hover:text-[#f5a623]">
                  {a.title}
                </strong>
                <span className="mt-3 block text-[15px] text-white/70">{longDate(a.date)}, on YouTube</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      {MEDIA_GROUPS.map((group) => (
        <section key={group.id} id={group.id} className="mx-auto max-w-[1280px] px-5">
          <div className="grid gap-5 border-t border-white/15 py-10 lg:grid-cols-[4fr_8fr]">
            <h2 className="text-balance text-[clamp(28px,6vw,38px)] font-extrabold leading-[1.05] tracking-[-0.04em]">
              {group.title}
            </h2>
            <ul className="gap-x-10 sm:columns-2">
              {group.links.map((link) => (
                <li key={link.url} className="break-inside-avoid">
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block min-h-11 py-2 text-[18px] font-semibold leading-snug hover:text-[#f5a623]"
                  >
                    {link.label}
                    {link.note ? <small className="block text-[14px] font-medium text-white/70">{link.note}</small> : null}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      <section className="mx-auto max-w-[1280px] px-5 pb-16 pt-10">
        <h2 className="text-[clamp(32px,7vw,56px)] font-extrabold leading-none tracking-[-0.045em]">
          All {episodes.length} episodes
        </h2>
        <ul className="mt-7 gap-x-10 sm:columns-2 lg:columns-3">
          {episodes.map((ep) => (
            <li key={ep.slug} className="break-inside-avoid border-t border-white/10">
              <Link
                href={episodeCanonicalPath(ep, episodes)}
                className="flex min-h-12 items-baseline gap-3 py-3 text-[17px] font-semibold hover:text-[#f5a623]"
              >
                <span className="w-7 shrink-0 text-[#f5a623]">{ep.frontmatter.episode ?? ''}</span>
                <span>
                  {ep.frontmatter.guest}
                  {ep.frontmatter.guest_org ? (
                    <span className="font-medium text-white/70"> {ep.frontmatter.guest_org}</span>
                  ) : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <FollowFooter />
    </main>
  )
}

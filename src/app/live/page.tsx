import type { Metadata } from 'next'
import { SITE_SHARE_IMAGE, BCZ_YAPZ_PAGE, SITE_URL } from '@/lib/config'
import Link from 'next/link'
import { getAllUpcoming } from '@/lib/upcoming'
import { LiveGuest } from './LiveGuest'
import { LiveStage } from './LiveStage'

import Image from 'next/image'
import { getAllEpisodes } from '@/lib/episodes'
import { SearchBox } from '../_components/SearchBox'

export const metadata: Metadata = {
  title: 'Live - BCZ YapZ',
  description:
    'Watch BetterCallZaal live on Twitch. Long-form conversations, music-first founders, web3 builders.',
  alternates: { canonical: `${SITE_URL}/live` },
  openGraph: {
    images: [SITE_SHARE_IMAGE],
    title: 'BCZ YapZ - Live',
    description: 'Watch BetterCallZaal live on Twitch.',
    type: 'website',
    url: `${SITE_URL}/live`,
  },
  twitter: {
    images: [SITE_SHARE_IMAGE.url],
    card: 'summary_large_image',
    title: 'BCZ YapZ - Live',
    description: 'Watch BetterCallZaal live on Twitch.',
    creator: '@bettercallzaal',
  },
}

const navigation = [
  ['Live', '/live'],
  ['Episodes', '/'],
  ['Guests', '/guests'],
  ['Topics', '/topics'],
  ['Podcast', '/subscribe'],
]

export default async function LivePage() {
  const { follow } = BCZ_YAPZ_PAGE
  const [latest, ...recent] = (await getAllEpisodes()).filter((ep) => ep.hasYoutube).slice(0, 4)

  return (
    <main className="min-h-screen bg-[#070a11] bg-[radial-gradient(ellipse_at_top_left,#1c2845,transparent_48%),radial-gradient(ellipse_at_top_right,#241632,transparent_42%)] text-white [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-4 [&_:focus-visible]:outline-gold motion-reduce:[&_*]:transition-none">
      <header className="border-b border-white/10 bg-black/30 px-4 sm:px-8">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3 lg:py-5">
          <Link href="/" className="flex items-center gap-2 text-lg font-black tracking-tight">
            <Image src="/podcast-cover.png" alt="" width={38} height={38} className="rounded-lg" />
            BCZ YapZ
          </Link>
          <nav
            aria-label="Main"
            className="order-last flex w-full justify-between text-sm font-semibold text-white/75 lg:order-none lg:w-auto lg:gap-8"
          >
            {navigation.map(([title, href]) => (
              <Link
                key={href}
                href={href}
                aria-current={href === '/live' ? 'page' : undefined}
                className="py-2 hover:text-gold aria-current:border-b-2 aria-current:border-gold aria-current:text-gold"
              >
                {title}
              </Link>
            ))}
          </nav>
          <a
            className="text-sm font-semibold text-gold hover:underline"
            href="https://paragraph.com/@thezao"
          >
            Newsletter &#8599;
          </a>
        </div>
      </header>

      <div className="px-4 py-6 sm:px-8 sm:py-10">
        <LiveStage>
          <LiveGuest upcoming={getAllUpcoming()} />
          {latest && (
            <Link
              href={`/ep/${latest.slug}`}
              className="group mt-8 grid items-center gap-5 border-y border-white/10 py-7 sm:grid-cols-[32%_1fr] sm:gap-8"
            >
              <div className="relative aspect-video overflow-hidden rounded-xl">
                <Image
                  src={latest.thumbnailUrl}
                  alt=""
                  fill
                  sizes="(min-width: 640px) 380px, 100vw"
                  className="object-cover"
                />
              </div>
              <div>
                <p className="text-xs font-bold tracking-[.18em] text-gold uppercase">
                  Latest replay &nbsp; / &nbsp; Ep. {latest.frontmatter.episode}
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight group-hover:text-gold sm:text-3xl">
                  {latest.frontmatter.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-white/70">
                  {latest.frontmatter.summary}
                </p>
                <p className="mt-4 text-sm font-bold">Watch replay &rarr;</p>
              </div>
            </Link>
          )}
        </LiveStage>
        <section className="mx-auto mt-10 max-w-[1200px]">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-2xl font-bold tracking-tight">Recent episodes</h2>
            <div className="w-full sm:max-w-sm">
              <p className="mb-2 text-xs text-white/70">Search episodes, guests and transcripts</p>
              <SearchBox />
            </div>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            {recent.map(({ slug, frontmatter, thumbnailUrl }) => (
              <Link key={slug} href={`/ep/${slug}`} className="group">
                <div className="relative aspect-video overflow-hidden rounded-xl ring-1 ring-white/15">
                  <Image
                    src={thumbnailUrl}
                    alt=""
                    fill
                    sizes="(min-width: 640px) 380px, 100vw"
                    className="object-cover"
                  />
                </div>
                <p className="mt-4 text-xs font-bold tracking-widest text-gold uppercase">
                  Ep. {frontmatter.episode} / {frontmatter.guest}
                </p>
                <h3 className="mt-1 font-semibold group-hover:text-gold">{frontmatter.title}</h3>
              </Link>
            ))}
          </div>
        </section>
        <footer className="mx-auto mt-12 flex max-w-[1200px] flex-wrap gap-6 border-t border-white/10 pt-6 text-sm text-white/75 [&_a:hover]:text-gold">
          <a href={follow.zaoSite.url} className="mr-auto font-bold text-white">
            The ZAO
          </a>
          <a href={follow.zaoChannel.url}>Community</a>
          <a href={follow.youtube.url}>YouTube</a>
          <a href={follow.x.url}>X</a>
        </footer>
      </div>
    </main>
  )
}

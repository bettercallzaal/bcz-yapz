import type { Metadata } from 'next'
import Link from 'next/link'
import { SITE_SHARE_IMAGE } from '@/lib/config'
import { getAllEpisodes } from '@/lib/episodes'

const SITE_URL = 'https://bczyapz.com'
const EPISODE_SLUG = '2026-12-08-tom-jubjub'
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

function recordedLabel(value: string | null | undefined): string | null {
  if (!value) return null
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (!match) return null
  const month = MONTHS[Number(match[2]) - 1]
  if (!month) return null
  return `${Number(match[3])} ${month} ${match[1]}`
}

export const metadata: Metadata = {
  title: 'Jub Jub - BCZ YapZ',
  description: 'BCZ YapZ collaboration with Tom from Jub Jub.',
  alternates: { canonical: `${SITE_URL}/jubjub` },
  openGraph: {
    title: 'Jub Jub - BCZ YapZ',
    description: 'BCZ YapZ collaboration with Tom from Jub Jub.',
    url: `${SITE_URL}/jubjub`,
    type: 'website',
    images: [SITE_SHARE_IMAGE],
  },
}

export const revalidate = 3600

export default async function JubjubPage() {
  const episodes = await getAllEpisodes()
  const episode = episodes.find((ep) => ep.slug === EPISODE_SLUG)
  const episodeHref = `/ep/${episode?.slug ?? EPISODE_SLUG}`
  const episodeNumber = episode?.frontmatter.episode
  const recorded = recordedLabel(episode?.displayDate)
  const links = episode?.frontmatter.guest_links ?? []

  return (
    <main className="min-h-screen bg-[#0a1628] text-white">
      <header className="border-b border-white/10 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <Link href="/" className="text-xs text-white/60 hover:text-[#f5a623]">
            &larr; All episodes
          </Link>
        </div>
      </header>

      <section className="px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#f5a623]">
            Collaboration
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Jub Jub</h1>
          <div className="mt-10 space-y-6 text-base leading-relaxed text-white/85 sm:text-lg">
            <p>
              Jub Jub is the project Tom brought to BCZ YapZ
              {episodeNumber ? ` episode ${episodeNumber}` : ''}. Zaal sat down with Tom from Jub Jub
              {recorded ? ` on ${recorded}` : ''}.
            </p>
            <p>
              <Link href={episodeHref} className="text-[#f5a623] hover:underline">
                {episodeNumber ? `Episode ${episodeNumber}` : 'The episode'}
              </Link>
            </p>
          </div>

          {links.length > 0 ? (
            <ul className="mt-8 flex flex-wrap gap-3 text-sm">
              {links.map((href) => (
                <li key={href}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md border border-white/10 bg-white/5 px-4 py-2 text-white/85 transition hover:border-[#f5a623]/60 hover:text-[#f5a623]"
                  >
                    {href.replace(/^https?:\/\//, '')}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </section>
    </main>
  )
}

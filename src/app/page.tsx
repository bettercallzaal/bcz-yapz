import type { Metadata } from 'next'
import { HeroSection } from './_components/HeroSection'
import { FeaturedEpisode } from './_components/FeaturedEpisode'
import { StartHere } from './_components/StartHere'
import { EpisodeList } from './_components/EpisodeList'
import { ArchiveTabs } from './_components/ArchiveTabs'
import { EarnedMediaList } from './_components/EarnedMediaList'
import { ZabalGamezList } from './_components/ZabalGamezList'
import { FollowFooter } from './_components/FollowFooter'
import { getAllEpisodes } from '@/lib/episodes'
import { showStats } from '@/lib/archive'
import { callStills } from '@/lib/calls'
import { rowData } from '@/lib/play-data'
import { parseChapters, type Chapter } from '@/lib/chapters'
import { ARCHIVE_QUOTES, openingQuotes } from '@/lib/quotes'

// Filters live in the query, so every filtered address points back here.
export const metadata: Metadata = { alternates: { canonical: '/' } }

export const revalidate = 3600

export default async function BczYapzPage() {
  const episodes = await getAllEpisodes()
  const chaptersBySlug: Record<string, Chapter[] | null> = {}
  for (const ep of episodes) {
    chaptersBySlug[ep.slug] = await parseChapters(ep.slug)
  }

  const latest = episodes[0]
  const [published, hours] = showStats(episodes)

  return (
    <main className="min-h-screen bg-[#0a1628]">
      {latest ? (
        <FeaturedEpisode episode={latest} episodes={episodes} chapters={chaptersBySlug[latest.slug]} />
      ) : null}
      <StartHere episodes={episodes} />
      {/* Every episode, featured one included, so the count and search cover all of them. */}
      <ArchiveTabs
        heading={`${published.value} episodes. ${hours.value} hours of talking.`}
        panels={{
          yapz: (
            <EpisodeList
              episodes={episodes}
              chaptersBySlug={chaptersBySlug}
              featuredSlug={latest?.slug}
              stills={callStills(episodes)}
              rows={rowData(episodes)}
              quotes={Object.fromEntries(ARCHIVE_QUOTES.map((q) => [q.slug, q.text]))}
            />
          ),
          'zabal-gamez': <ZabalGamezList />,
          'earned-media': <EarnedMediaList />,
        }}
      />
      <HeroSection quotes={openingQuotes(episodes)} />
      <FollowFooter />
    </main>
  )
}

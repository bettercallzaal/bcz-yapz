import type { Metadata } from 'next'
import { SITE_SHARE_IMAGE } from '@/lib/config'
import Link from 'next/link'
import { FollowFooter } from '@/app/_components/FollowFooter'
import { Directory } from '@/app/_components/Directory'
import { getAllEpisodes } from '@/lib/episodes'

const SITE_URL = 'https://bczyapz.com'

export const metadata: Metadata = {
  title: 'Topics - BCZ YapZ',
  description:
    'Browse BCZ YapZ episodes by topic - web3 music, bounties, governance, Farcaster, coordination, and more.',
  alternates: { canonical: `${SITE_URL}/topics` },
  openGraph: {
    images: [SITE_SHARE_IMAGE],
    title: 'BCZ YapZ - Topics',
    description: 'Browse the archive by topic.',
    type: 'website',
    url: `${SITE_URL}/topics`,
  },
}

export const revalidate = 3600

export default async function TopicsPage() {
  const episodes = await getAllEpisodes()
  const counts = new Map<string, number>()
  for (const ep of episodes) {
    for (const t of ep.frontmatter.topics) {
      counts.set(t, (counts.get(t) ?? 0) + 1)
    }
  }
  const sorted = [...counts.entries()].sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0])
  )

  const shared = sorted.filter(([, count]) => count > 1).length

  return (
    <main className="bg-[#0a1628] text-white">
      <div className="mx-auto max-w-[1280px] px-5 pb-20 max-sm:pb-10 pt-12 max-sm:pt-7">
        <h1 className="text-balance text-[clamp(46px,11vw,104px)] max-sm:text-[32px] sm:max-lg:text-[56px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-[0.93] tracking-[-0.055em]">
          {sorted.length} things to talk about.
        </h1>
        <p className="mt-6 max-sm:mt-4 max-w-[34em] text-[19px] max-sm:text-[16px] leading-relaxed text-white/85">
          Every topic from {episodes.length} episodes. {shared} of them came up more than once, and those come first.
        </p>

        <Directory
          label="Find a topic"
          className="mt-8 max-sm:mt-5 flex flex-wrap items-baseline gap-x-6 gap-y-1 font-bold tracking-[-0.02em]"
          entries={sorted.map(([topic, count]) => ({
            keywords: `${topic} ${topic.replace(/-/g, ' ')}`,
            card: (
              <li key={topic}>
                <Link
                  href={`/topic/${topic}`}
                  className={`inline-flex min-h-11 items-center gap-2 hover:text-[#f5a623] ${size(count)}`}
                >
                  {topic.replace(/-/g, ' ')}
                  {count > 1 ? <span className="text-[16px] font-semibold text-[#f5a623]">{count}</span> : null}
                </Link>
              </li>
            ),
          }))}
        />
      </div>
      <FollowFooter />
    </main>
  )
}

/** The more a topic comes up, the larger its name. */
function size(count: number): string {
  if (count > 4) return 'text-[clamp(40px,9vw,76px)] max-sm:text-[26px] sm:max-lg:text-[44px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-none tracking-[-0.05em]'
  if (count > 2) return 'text-[clamp(28px,6vw,42px)] max-sm:text-[20px] font-extrabold leading-tight tracking-[-0.04em]'
  if (count > 1) return 'text-[25px] max-sm:text-[19px]'
  return 'text-[17px] max-sm:text-[16px] text-white/80'
}

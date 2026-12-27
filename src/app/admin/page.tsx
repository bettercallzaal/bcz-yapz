import type { Metadata } from 'next'
import Link from 'next/link'
import { getAllEpisodes } from '@/lib/episodes'
import { episodeCommentSlug } from '@/lib/invite'
import { episodeCanonicalPath } from '@/lib/episode-path'
import { AdminPanel } from './AdminPanel'

export const metadata: Metadata = {
  title: 'Admin - BCZ YapZ',
  robots: { index: false, follow: false },
}

export default async function AdminPage() {
  const all = await getAllEpisodes()
  const episodes = all.map((e) => ({
    slug: episodeCommentSlug(e),
    href: episodeCanonicalPath(e, all),
    label: `${e.frontmatter.episode ? `Ep ${e.frontmatter.episode} - ` : ''}${e.frontmatter.guest}`,
  }))
  return (
    <main className="min-h-screen bg-[#0a1628] px-4 py-8 max-sm:py-5 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-[16px] text-white/70 hover:text-[#f5a623]">&larr; All episodes</Link>
        <h1 className="mt-3 text-[clamp(38px,9vw,64px)] max-sm:text-[24px] sm:max-lg:text-[44px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-none tracking-[-0.05em]">Admin</h1>
        <div className="mt-6 max-sm:mt-4">
          <AdminPanel episodes={episodes} />
        </div>
      </div>
    </main>
  )
}

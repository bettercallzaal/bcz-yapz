import fs from 'node:fs'
import path from 'node:path'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { StartHere } from '@/app/_components/StartHere'
import { GUEST_EMAIL, SITE_URL } from '@/lib/config'
import { getAllEpisodes } from '@/lib/episodes'
import { GUEST_PAGE_ID } from '@/lib/guest-seal'
import { OwnPage } from './OwnPage'

const DIR = path.join(process.cwd(), 'content/guest-pages')
const TITLE = 'An open seat on BCZ YapZ'
const DESCRIPTION = 'BCZ YapZ is a video interview show, hosted by Zaal.'
const SHARE = {
  url: `${SITE_URL}/guest/share.jpg`,
  width: 1200,
  height: 630,
  alt: 'Zaal on a video call, next to an open seat. Come on the show.',
}

/** The same for every guest. No address here: a share card that named one would drop the key from the link. */
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  robots: { index: false, follow: false },
  openGraph: { title: TITLE, description: DESCRIPTION, type: 'website', images: [SHARE] },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [SHARE.url] },
}

export const dynamicParams = false

export function generateStaticParams() {
  if (!fs.existsSync(DIR)) return []
  return fs
    .readdirSync(DIR)
    .filter((file) => file.endsWith('.json') && GUEST_PAGE_ID.test(file.slice(0, -5)))
    .map((file) => ({ id: file.slice(0, -5) }))
}

/** The scrambled words, or null when there is no such page. */
function readSealed(id: string): string | null {
  if (!GUEST_PAGE_ID.test(id)) return null
  try {
    const { sealed } = JSON.parse(fs.readFileSync(path.join(DIR, `${id}.json`), 'utf8')) as { sealed?: unknown }
    return typeof sealed === 'string' ? sealed : null
  } catch {
    return null
  }
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const sealed = readSealed((await params).id)
  if (!sealed) notFound()
  return (
    <main>
      <OwnPage sealed={sealed} email={GUEST_EMAIL}>
        <StartHere episodes={await getAllEpisodes()} heading="Get a feel for the show." listen={false} />
      </OwnPage>
    </main>
  )
}

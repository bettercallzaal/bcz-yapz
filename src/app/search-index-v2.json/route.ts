import { SEARCH_VERSION, type SearchEpisode } from '@/lib/search'
import { getAllEpisodes } from '@/lib/episodes'
import { parseTranscript } from '@/lib/transcript'

export const revalidate = 3600

export async function GET() {
  const episodes = await getAllEpisodes()
  const docs: SearchEpisode[] = []

  for (const { slug, frontmatter: fm } of episodes) {
    const transcript = parseTranscript(slug)
    if (!transcript?.paragraphs.length) continue

    // Send metadata once per episode. Cut excerpts after matching full text.
    docs.push({
      slug,
      ep: fm.episode ? `Ep ${fm.episode}` : slug,
      guest: fm.guest,
      guestOrg: fm.guest_org,
      topics: fm.topics,
      paragraphs: transcript.paragraphs.map(({ startSec, anchor, text }) => ({
        startSec, anchor, text,
      })),
    })
  }

  return Response.json({ version: SEARCH_VERSION, docs }, {
    headers: { 'cache-control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
  })
}

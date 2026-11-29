import { getAllEpisodes } from '@/lib/episodes'
import { buildFeedXml } from '@/lib/feed'

export const revalidate = 3600

export async function GET() {
  const episodes = await getAllEpisodes()
  return new Response(buildFeedXml(episodes), {
    headers: {
      'content-type': 'application/rss+xml; charset=utf-8',
      'cache-control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}

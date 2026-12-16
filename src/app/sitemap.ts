import type { MetadataRoute } from 'next'
import { getAllEpisodes } from '@/lib/episodes'
import { getAllUpcoming } from '@/lib/upcoming'

const SITE_URL = 'https://bczyapz.com'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const episodes = await getAllEpisodes()

  const epEntries: MetadataRoute.Sitemap = episodes.map((ep) => ({
    url: `${SITE_URL}/ep/${ep.slug}`,
    changeFrequency: 'weekly',
    priority: ep.frontmatter.youtube_url ? 0.7 : 0.4,
  }))

  const topicSet = new Set<string>()
  for (const ep of episodes)
    for (const t of ep.frontmatter.topics) topicSet.add(t)
  const topicEntries: MetadataRoute.Sitemap = [...topicSet].map((slug) => ({
    url: `${SITE_URL}/topic/${slug}`,
    changeFrequency: 'weekly',
    priority: 0.5,
  }))

  const upcomingEntries: MetadataRoute.Sitemap = getAllUpcoming()
    .filter((u) => !episodes.some((ep) => ep.frontmatter.episode === u.episode))
    .map((u) => ({
      url: `${SITE_URL}/${u.episode}`,
      changeFrequency: 'hourly',
      priority: 0.8,
    }))

  return [
    ...upcomingEntries,
    {
      url: SITE_URL,
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${SITE_URL}/live`,
      changeFrequency: 'always',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/about`,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/press`,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/guests`,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/topics`,
      changeFrequency: 'weekly',
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/subscribe`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/media`,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/feed.xml`,
      changeFrequency: 'daily',
      priority: 0.5,
    },
    ...epEntries,
    ...topicEntries,
  ]
}

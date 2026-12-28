import { BCZ_YAPZ_PAGE } from '@/lib/config'

/** Where to hear the show. Spotify and Apple Podcasts join once their links are in the config. */
export function ListenOn() {
  const { spotify, apple } = BCZ_YAPZ_PAGE.listen
  const places = [
    ['Spotify', spotify],
    ['Apple Podcasts', apple],
    ['YouTube', BCZ_YAPZ_PAGE.youtubeChannel],
    ['Any app, by RSS', spotify || apple ? '/feed.xml' : ''],
  ].filter(([, url]) => url)
  return (
    <ul aria-label="Listen on" className="flex flex-wrap gap-2.5 text-[16px] font-bold">
      {places.map(([label, url]) => (
        <li key={label}>
          <a
            href={url}
            target={url.startsWith('/') ? undefined : '_blank'}
            rel={url.startsWith('/') ? undefined : 'noopener noreferrer'}
            className="inline-flex min-h-12 items-center rounded-full border-2 border-white/30 px-5 text-white hover:border-[#f5a623] hover:text-[#f5a623]"
          >
            {label}
          </a>
        </li>
      ))}
    </ul>
  )
}

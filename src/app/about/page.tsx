import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { FollowFooter } from '@/app/_components/FollowFooter'
import { showStats } from '@/lib/archive'
import { getAllEpisodes } from '@/lib/episodes'
import { BCZ_YAPZ_PAGE, SITE_SHARE_IMAGE } from '@/lib/config'

const SITE_URL = 'https://bczyapz.com'

export const metadata: Metadata = {
  title: 'About - BCZ YapZ',
  description:
    'BCZ YapZ is a long-form interview show hosted by Zaal. Each episode is a conversation with a builder, founder, or organizer working on something worth understanding.',
  alternates: { canonical: `${SITE_URL}/about` },
  openGraph: {
    images: [SITE_SHARE_IMAGE],
    title: 'About BCZ YapZ',
    description: 'The show, the host, the why.',
    url: `${SITE_URL}/about`,
    type: 'website',
  },
}

export const revalidate = 3600

/** Real moments from three calls. They take turns. */
const MOMENTS = [
  { src: '/guest/laugh.webp', alt: 'Krem Beats and Zaal laughing on a call', delay: '' },
  { src: '/guest/talk.webp', alt: '', delay: 'opacity-0 [animation-delay:6s]' },
  { src: '/guest/video.webp', alt: '', delay: 'opacity-0 [animation-delay:12s]' },
]

const LINK = 'text-[#f5a623] underline decoration-2 underline-offset-4 hover:text-white'
const WAYS = [
  ['The archive', '/', 'Every episode, with words you can search.'],
  ['Watch live', '/live', 'On Twitch, when a show is on.'],
  ['YouTube', BCZ_YAPZ_PAGE.youtubeChannel, 'Where every episode is posted.'],
  ['RSS feed', '/feed.xml', 'New episodes in any feed reader. No audio yet.'],
] as const

export default async function AboutPage() {
  const episodes = await getAllEpisodes()
  const [shows, hours, guests] = showStats(episodes)
  const minutes = episodes.flatMap((ep) => (ep.frontmatter.youtube_url && ep.durationMin ? [ep.durationMin] : []))

  return (
    <main className="bg-[#0a1628] text-white">
      <div className="mx-auto max-w-[1280px] px-5 grid items-center gap-9 max-sm:gap-5 pb-14 max-sm:pb-8 pt-8 max-sm:pt-5 lg:grid-cols-[6fr_7fr] lg:gap-14 lg:pt-10">
        <div>
          <h1 className="text-balance text-[clamp(46px,11vw,76px)] max-sm:text-[32px] sm:max-lg:text-[56px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-[0.95] tracking-[-0.055em]">
            Zaal calls. People talk.
          </h1>
          <p className="mt-6 max-sm:mt-4 max-w-[34em] text-[19px] max-sm:text-[16px] leading-relaxed text-white/85">
            BCZ YapZ is a long-form interview show. Each episode is one conversation with a builder, founder or
            organizer working on something worth understanding.
          </p>
        </div>
        <div className="relative aspect-video overflow-hidden rounded-2xl bg-black">
          {MOMENTS.map(({ src, alt, delay }, i) => (
            <Image
              key={src}
              src={src}
              alt={alt}
              fill
              priority={i === 0}
              sizes="(max-width: 1024px) 100vw, 660px"
              className={`animate-turns object-cover motion-reduce:animate-none ${delay}`}
            />
          ))}
        </div>
      </div>

      <p className="mx-auto max-w-[1280px] px-5 py-10 max-sm:py-6 text-balance text-[clamp(36px,8.6vw,84px)] max-sm:text-[24px] sm:max-lg:text-[44px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-none tracking-[-0.05em] text-[#f5a623]">
        {[`${shows.value} episodes.`, `${guests.value} guests.`, `${hours.value} hours.`].map((fact) => (
          <span key={fact} className="mr-[0.25em] inline-block">
            {fact}
          </span>
        ))}
      </p>

      <div className="mx-auto max-w-[1280px] px-5 grid gap-10 max-sm:gap-6 py-12 max-sm:py-7 lg:grid-cols-2 lg:gap-16">
        <section>
          <h2 className="text-[clamp(32px,7vw,56px)] max-sm:text-[23px] sm:max-lg:text-[38px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-none tracking-[-0.045em]">The show</h2>
          <div className="mt-6 max-sm:mt-4 grid gap-5 text-[18px] max-sm:text-[16px] leading-relaxed text-white/85">
            <p>
              Web3 music, decentralized governance, AI tools, coordination experiments, community work in Maine, and
              more. Episodes run {Math.min(...minutes)} to {Math.max(...minutes)} minutes and go out on YouTube and
              Twitch.
            </p>
            <p>
              Almost every talk is written out here, so you can search the words and tap any line to hear it.
            </p>
            <p>
              The show lives inside{' '}
              <a href="https://thezao.com" target="_blank" rel="noopener noreferrer" className={LINK}>
                The ZAO
              </a>
              , a community building open social, music, governance and AI tools. If a guest belongs anywhere in that
              orbit, they belong on this show.
            </p>
          </div>
        </section>
        <section className="grid gap-6 max-sm:gap-4 sm:grid-cols-[200px_1fr] sm:items-start">
          <Image
            src="/guest/seat-zaal.webp"
            alt="Zaal, smiling on a call"
            width={520}
            height={650}
            sizes="(max-width: 640px) 100vw, 200px"
            className="aspect-[4/5] h-auto w-full rounded-2xl object-cover"
          />
          <div>
            <h2 className="text-[clamp(32px,7vw,56px)] max-sm:text-[23px] sm:max-lg:text-[38px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-none tracking-[-0.045em]">Your host, Zaal</h2>
            <div className="mt-6 max-sm:mt-4 grid gap-5 text-[18px] max-sm:text-[16px] leading-relaxed text-white/85">
              <p>
                Zaal founded The ZAO to bring profit-margin data and IP rights back to independent artists. He runs ZAO
                OS, COC Concertz, WaveWarZ and more, where music, web3 and coordination meet.
              </p>
              <p>The show is one of the ways he meets the people building alongside him, and hands them a megaphone.</p>
            </div>
          </div>
        </section>
      </div>

      <section className="mx-auto max-w-[1280px] px-5 pb-16 max-sm:pb-8 pt-6 max-sm:pt-4">
        <h2 className="text-[clamp(32px,7vw,56px)] max-sm:text-[23px] sm:max-lg:text-[38px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-none tracking-[-0.045em]">Start here</h2>
        <ul className="mt-6 max-sm:mt-4 border-t border-white/15">
          {WAYS.map(([label, href, text]) => {
            const away = href.startsWith('http')
            return (
              <li key={label} className="border-b border-white/15">
                <Link
                  href={href}
                  target={away ? '_blank' : undefined}
                  rel={away ? 'noopener noreferrer' : undefined}
                  className="group grid gap-1 py-5 sm:grid-cols-[1fr_1fr] sm:items-baseline"
                >
                  <strong className="text-[28px] max-sm:text-[22px] font-extrabold tracking-[-0.035em] group-hover:text-[#f5a623]">
                    {label}
                  </strong>
                  <span className="text-[17px] max-sm:text-[16px] text-white/75">{text}</span>
                </Link>
              </li>
            )
          })}
        </ul>
        <p className="mt-6 max-sm:mt-4 max-w-[34em] text-[19px] max-sm:text-[16px] leading-relaxed text-white/85">
          Building something Zaal should know about? Message{' '}
          <a href={BCZ_YAPZ_PAGE.hostFarcaster} target="_blank" rel="noopener noreferrer" className={LINK}>
            @zaal on Farcaster
          </a>{' '}
          or{' '}
          <a href={BCZ_YAPZ_PAGE.follow.x.url} target="_blank" rel="noopener noreferrer" className={LINK}>
            @bettercallzaal on X
          </a>
          .
        </p>
      </section>
      <FollowFooter />
    </main>
  )
}

import type { Metadata } from 'next'
import Image from 'next/image'
import { FollowFooter } from '@/app/_components/FollowFooter'
import { BCZ_YAPZ_PAGE, SITE_SHARE_IMAGE } from '@/lib/config'

const SITE_URL = 'https://bczyapz.com'

export const metadata: Metadata = {
  title: 'Press kit - BCZ YapZ',
  description:
    'Brand assets, copy, and contact info for BCZ YapZ. Logos, OG art, colors, host bio, official descriptions.',
  alternates: { canonical: `${SITE_URL}/press` },
  openGraph: {
    images: [SITE_SHARE_IMAGE],
    title: 'BCZ YapZ press kit',
    description: 'Brand assets + official copy.',
    url: `${SITE_URL}/press`,
    type: 'website',
  },
}

const COLOURS = [
  { name: 'Navy', hex: '#0a1628', use: 'Background', look: 'bg-[#0a1628] text-white' },
  { name: 'Gold', hex: '#f5a623', use: 'Accent', look: 'bg-[#f5a623] text-[#0a1628]' },
  { name: 'Soft navy', hex: '#0d1b2a', use: 'Cards', look: 'bg-[#0d1b2a] text-white' },
  { name: 'White', hex: '#ffffff', use: 'Text', look: 'bg-white text-[#0a1628]' },
]

const FILES = [
  ['Share picture with live numbers', '/opengraph-image', '1200 x 630, made fresh from the archive.'],
  ['RSS feed', '/feed.xml', 'New episodes in any feed reader. No audio yet.'],
  ['Sitemap', '/sitemap.xml', 'Every episode and page.'],
] as const

const LINK = 'text-[#f5a623] underline decoration-2 underline-offset-4 hover:text-white'

export default function PressPage() {
  const { tagline, about, hostFarcaster, follow } = BCZ_YAPZ_PAGE

  return (
    <main className="bg-[#0a1628] text-white">
      <div className="mx-auto max-w-[1280px] px-5 pb-12 max-sm:pb-7 pt-10 max-sm:pt-6">
        <h1 className="text-[17px] max-sm:text-[16px] font-semibold text-white/75">Press kit</h1>
        <p className="mt-1 text-[clamp(72px,13vw,168px)] max-sm:text-[34px] sm:max-lg:text-[96px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-[0.88] tracking-[-0.07em] text-[#f5a623]">
          BCZ YapZ
        </p>
        <p className="mt-6 max-sm:mt-4 max-w-[34em] text-[19px] max-sm:text-[16px] leading-relaxed text-white/85">
          That is how the name is written: capital BCZ, capital Y, capital Z at the end. Never &quot;BCZ Yaps&quot; or
          &quot;bcz yapz&quot;.
        </p>
      </div>

      <section className="mx-auto max-w-[1280px] px-5 grid gap-10 max-sm:gap-6 py-12 max-sm:py-7 lg:grid-cols-[7fr_5fr] lg:gap-16">
        <div>
          <h2 className="text-[clamp(32px,7vw,56px)] max-sm:text-[23px] sm:max-lg:text-[38px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-none tracking-[-0.045em]">Copy these words</h2>
          <h3 className="mt-7 max-sm:mt-4 text-[16px] font-semibold text-white/70">In one line</h3>
          <p className="mt-2 text-balance text-[clamp(26px,6vw,36px)] max-sm:text-[19px] font-bold leading-[1.15] tracking-[-0.03em]">
            {tagline}
          </p>
          <h3 className="mt-8 max-sm:mt-5 text-[16px] font-semibold text-white/70">In a paragraph</h3>
          <p className="mt-2 max-w-[38em] text-[18px] max-sm:text-[16px] leading-relaxed text-white/85">{about}</p>
        </div>
        <div className="grid content-start gap-5 sm:max-lg:grid-cols-[200px_1fr]">
          <Image
            src="/guest/seat-zaal.webp"
            alt="Zaal, smiling on a call"
            width={520}
            height={650}
            sizes="(max-width: 1024px) 100vw, 480px"
            className="aspect-square max-sm:aspect-[4/3] h-auto w-full rounded-2xl object-cover object-top max-sm:object-center"
          />
          <div>
            <h2 className="text-[30px] max-sm:text-[22px] font-extrabold tracking-[-0.04em]">Zaal, the host</h2>
            <p className="mt-2 text-[18px] max-sm:text-[16px] leading-relaxed text-white/85">
              Founder of{' '}
              <a href="https://thezao.com" target="_blank" rel="noopener noreferrer" className={LINK}>
                The ZAO
              </a>
              . Find him as{' '}
              <a href={hostFarcaster} target="_blank" rel="noopener noreferrer" className={LINK}>
                @zaal on Farcaster
              </a>{' '}
              and{' '}
              <a href={follow.x.url} target="_blank" rel="noopener noreferrer" className={LINK}>
                @bettercallzaal on X
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="colours" className="pt-6 max-sm:pt-4">
        <h2 id="colours" className="mx-auto max-w-[1280px] px-5 text-[clamp(32px,7vw,56px)] max-sm:text-[23px] sm:max-lg:text-[38px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-none tracking-[-0.045em]">
          Colors
        </h2>
        <ul className="mt-7 max-sm:mt-4 grid border-y border-white/15 sm:grid-cols-2 lg:grid-cols-4">
          {COLOURS.map((c) => (
            <li key={c.hex} className={`flex min-h-[170px] max-sm:min-h-[112px] flex-col justify-end p-5 lg:min-h-[260px] ${c.look}`}>
              <strong className="text-[28px] max-sm:text-[22px] font-extrabold tracking-[-0.04em]">{c.name}</strong>
              <span className="text-[17px] max-sm:text-[16px] font-semibold">{c.hex}</span>
              <span className="text-[15px]">{c.use}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 grid gap-10 max-sm:gap-6 py-16 max-sm:py-8 lg:grid-cols-[7fr_5fr] lg:items-center lg:gap-16">
        <a href="/og-image.jpg" download className="group block">
          <Image
            src="/og-image.jpg"
            alt="The BCZ YapZ share picture"
            width={1600}
            height={900}
            sizes="(max-width: 1024px) 100vw, 720px"
            className="h-auto w-full rounded-2xl"
          />
          <span className="mt-4 inline-flex min-h-[54px] max-sm:min-h-12 items-center rounded-xl px-6 text-[17px] max-sm:text-[16px] font-extrabold transition bg-[#f5a623] text-[#0a1628] group-hover:brightness-110">
            Download the share picture
          </span>
        </a>
        <ul className="border-t border-white/15">
          {FILES.map(([label, href, text]) => (
            <li key={href} className="border-b border-white/15">
              <a href={href} className="group block py-5">
                <strong className="block text-[23px] max-sm:text-[18px] font-extrabold leading-tight tracking-[-0.03em] group-hover:text-[#f5a623]">
                  {label}
                </strong>
                <span className="mt-1 block text-[16px] text-white/75">{text}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <FollowFooter />
    </main>
  )
}

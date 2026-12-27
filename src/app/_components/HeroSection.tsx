import Link from 'next/link'
import { BCZ_YAPZ_PAGE } from '@/lib/config'
import type { OpeningQuote } from '@/lib/quotes'
import { HeroTalk } from './HeroTalk'

const NEWSLETTER_URL = 'https://paragraph.com/@thezao'
const NEWSLETTER_EMBED = 'https://paragraph.com/@thezao/embed?minimal=true'

export function HeroSection({ quotes = [] }: { quotes?: OpeningQuote[] }) {
  const { title, tagline, youtubeChannel } = BCZ_YAPZ_PAGE

  return (
    <section className="bg-[#0a1628] text-white">
      <HeroTalk
        quotes={quotes}
        intro={
          <div>
            <h1 className="text-[30px] max-sm:text-[22px] font-extrabold leading-none tracking-[-0.04em] text-[#f5a623] lg:text-[28px]">{title}</h1>
            <p className="mt-2 max-w-[34em] leading-snug text-white/85">{tagline} Hosted by Zaal.</p>
          </div>
        }
      >
        <div className="grid gap-3.5 border-t border-white/15 pt-5 lg:grid-cols-[1fr_auto] lg:gap-7 lg:pt-3">
          <div>
            <p className="mb-2.5 text-[14px] leading-snug text-white/70 lg:mb-2 lg:text-[13px]">
              <b className="block text-[16px] text-white">Get The ZAO newsletter by email</b>
              The wider ZAO newsletter, not an episode alert. Your email goes to Paragraph, not this
              site.{' '}
              <a href={NEWSLETTER_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                Form not loading?
              </a>
            </p>
            <iframe
              src={NEWSLETTER_EMBED}
              title="Subscribe to The ZAO newsletter"
              className="h-[70px] w-full rounded-lg bg-white"
              loading="lazy"
              scrolling="no"
            />
          </div>
          <nav
            aria-label="Watch the show"
            className="flex gap-7 max-sm:gap-4 text-[17px] max-sm:text-[16px] font-bold lg:flex-col lg:justify-end lg:gap-0"
          >
            <Link href="/live" className="inline-flex min-h-11 items-center hover:text-[#f5a623]">Watch live</Link>
            <a
              href={youtubeChannel}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center hover:text-[#f5a623]"
            >
              YouTube
            </a>
          </nav>
        </div>
      </HeroTalk>
    </section>
  )
}

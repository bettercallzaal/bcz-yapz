import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { SITE_SHARE_IMAGE } from '@/lib/config'
import { FollowFooter } from '@/app/_components/FollowFooter'
import { getAllEpisodes } from '@/lib/episodes'
import { longDate } from '@/lib/long-date'

const SITE_URL = 'https://bczyapz.com'
const EPISODE_SLUG = '2026-12-08-tom-jubjub'
const YOUTUBE_THUMB = 'https://i.ytimg.com/vi/fI0S1-zAmBw/hqdefault.jpg'

const focusRing =
  'rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5a623]'

export const metadata: Metadata = {
  title: 'BCZ YapZ x JubJub',
  description:
    'A BCZ YapZ collaboration page with Tom McCarthy of JubJub. The work is in development: a proposed playback experiment, not a live payout.',
  alternates: { canonical: `${SITE_URL}/jubjub` },
  // Kept out of search until Tom has reviewed the page.
  robots: { index: false, follow: false },
  openGraph: {
    title: 'BCZ YapZ x JubJub',
    description:
      'A collaboration page with Tom McCarthy of JubJub. In development. No live player or payout.',
    url: `${SITE_URL}/jubjub`,
    type: 'website',
    images: [SITE_SHARE_IMAGE],
  },
}

export const revalidate = 3600

const contents = [
  { href: '#offers', label: 'What JubJub offers' },
  { href: '#episode', label: 'Episode 33' },
  { href: '#experiment', label: 'Playback experiment' },
  { href: '#dj-zao', label: 'DJ ZAO' },
  { href: '#sparkz', label: 'Sparkz' },
  { href: '#pilot', label: 'Episode 33 pilot' },
  { href: '#questions', label: 'Questions for Tom' },
  { href: '#roadmap', label: 'Roadmap' },
  { href: '#resources', label: 'Resources' },
]

const resources: { href: string; label: string; note: string }[] = [
  {
    href: 'https://jubjubapp.com',
    label: 'JubJub',
    note: 'Product home. Media ownership and payment infrastructure for video creators.',
  },
  {
    href: 'https://jubjubapp.com/developers',
    label: 'JubJub for developers',
    note: 'How a site can add their pay-per-second player. Not installed here.',
  },
  {
    href: 'https://jubjubapp.com/pricing',
    label: 'JubJub pricing',
    note: 'No card needed to start. A small fee on settled revenue, only when content earns. No percentage is published there.',
  },
  {
    href: 'https://jubjubapp.com/manifesto',
    label: 'JubJub manifesto',
    note: 'A position paper from the JubJub team on why JubJub exists, signed by Tom.',
  },
  {
    href: 'https://github.com/JubJub-app/jubjub-sdk',
    label: 'jubjub-sdk on GitHub',
    note: 'Open-source SDK. Apache 2.0 license. This archive does not load it.',
  },
  {
    href: 'https://api.jubjubapp.com/v2/mcp',
    label: 'JubJub agent endpoint',
    note: 'Public MCP address for agents. Not connected to BCZ YapZ.',
  },
  {
    href: 'https://x.com/jubjubapp',
    label: 'JubJub on X',
    note: 'Public account linked from episode 33.',
  },
  {
    href: 'https://jubjubstudio.com',
    label: 'JubJub Studio',
    note: 'A JubJub-branded site from Tom, founder of JubJub. Not part of this experiment.',
  },
  {
    href: 'https://dj.thezao.com',
    label: 'DJ ZAO',
    note: 'The DJ that only plays ZAO artists. Not connected to JubJub.',
  },
  {
    href: 'https://trysparkz.com',
    label: 'Sparkz',
    note: "Where The ZAO's projects live. No JubJub integration today.",
  },
]

export default async function JubjubPage() {
  const episodes = await getAllEpisodes()
  const episode = episodes.find((ep) => ep.slug === EPISODE_SLUG)
  const episodeHref = `/ep/${episode?.slug ?? EPISODE_SLUG}`
  const episodeNumber = episode?.frontmatter.episode
  const recorded = longDate(episode?.displayDate ?? null)
  const minutes = episode?.frontmatter.duration_min
  const youtubeUrl = episode?.frontmatter.youtube_url
  const videoId = episode?.frontmatter.youtube_video_id
  const artwork = videoId ? YOUTUBE_THUMB : episode?.thumbnailUrl

  return (
    <main className="bg-[#0a1628] text-white">
      <a
        href="#content"
        className={`absolute left-4 top-4 z-20 -translate-y-24 bg-[#0a1628] px-3 py-2 text-sm text-[#f5a623] focus:translate-y-0 ${focusRing}`}
      >
        Skip to content
      </a>

      <div id="content" className="mx-auto max-w-[1280px] px-5 pb-16 max-sm:pb-8 pt-8 max-sm:pt-5">
        <div className="grid gap-9 max-sm:gap-5 lg:grid-cols-[7fr_5fr] lg:items-center lg:gap-14">
          <div>
            <p className="text-[19px] max-sm:text-[16px] font-bold text-[#f5a623]">In development</p>
            <h1 className="mt-2 text-[clamp(56px,14vw,128px)] max-sm:text-[32px] sm:max-lg:text-[56px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-[0.88] tracking-[-0.06em]">
              BCZ YapZ <span className="text-[#f5a623]">x</span> JubJub
            </h1>
            <p className="mt-6 max-sm:mt-4 max-w-[34em] text-[19px] max-sm:text-[16px] leading-relaxed text-white/85">
              Zaal sat down with Tom McCarthy, founder of JubJub. This is the home for
              that conversation and for the experiments that might follow it. This
              collaboration is in development. It is not a signed partnership. No player,
              payout, or wallet action is live on this site.
            </p>
          </div>
          <div className="overflow-hidden rounded-2xl">
            <Image
              src="/guest/seat-33.webp"
              alt="Tom McCarthy on the call with Zaal"
              width={520}
              height={626}
              priority
              sizes="(max-width: 1024px) 100vw, 500px"
              className="aspect-square max-sm:aspect-[4/3] h-auto w-full animate-breathe object-cover object-top max-sm:object-[50%_12%] motion-reduce:animate-none"
            />
          </div>
        </div>
        <aside className="mt-12 max-sm:mt-7 border-t-[3px] border-[#f5a623] pt-5">
          <h2 className="text-[17px] max-sm:text-[16px] font-bold text-[#f5a623]">Read this first</h2>
          <ul className="mt-3 grid gap-x-10 gap-y-3 text-[clamp(20px,4.4vw,25px)] max-sm:text-[17px] font-bold leading-snug tracking-[-0.025em] md:grid-cols-3">
            <li>Episode {episodeNumber ?? 33} is published on YouTube.</li>
            <li>The archive transcript is still pending.</li>
            <li>Every payout idea below is a proposal.</li>
          </ul>
        </aside>

        <nav aria-label="On this page" className="mt-10 max-sm:mt-6">
          <ul className="flex flex-wrap gap-x-7 gap-y-1 text-[17px] max-sm:text-[16px] font-semibold">
            {contents.map((item) => (
              <li key={item.href}>
                <a href={item.href} className={`inline-flex min-h-11 items-center underline decoration-white/30 underline-offset-4 hover:text-[#f5a623] ${focusRing}`}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <Section id="offers" eyebrow="Independent creators" title="What JubJub offers">
        <p>
          JubJub describes itself, on jubjubapp.com, as media ownership and payment
          infrastructure for video creators. The notes below are that public description.
          They are not a BCZ YapZ promise, and the example figures on the JubJub homepage
          are illustrations, so they are not repeated here.
        </p>
        <div className="mt-8 max-sm:mt-5 grid gap-x-8 gap-y-7 max-sm:gap-y-4 md:grid-cols-3">
          <Offer
            title="Publish from one place"
            body="A creator uploads a video and can send it to YouTube, TikTok, Instagram, Facebook, LinkedIn and Vimeo from one workflow."
          />
          <Offer
            title="An ownership record"
            body="JubJub says each piece is hashed, signed and written on-chain, tied to the creator's address."
          />
          <Offer
            title="Paid when people watch"
            body="Viewers can pay per second in USDC on Base. Collaborators on a split are paid from the same earning. JubJub's pricing page says no card is needed to start, and a small fee is taken on settled revenue only when content earns. No percentage is stated here."
          />
        </div>
      </Section>

      <Section id="episode" eyebrow="Featured conversation" title="Episode 33 with Tom McCarthy">
        <div className="grid gap-8 max-sm:gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start">
          <div>
            {artwork ? (
              <div className="overflow-hidden rounded-2xl">
                <Image
                  src={artwork}
                  alt="YouTube thumbnail for BCZ YapZ episode 33 with Tom McCarthy"
                  width={480}
                  height={360}
                  className="aspect-video h-auto w-full object-cover"
                />
              </div>
            ) : null}
          </div>
          <div>
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Fact label="Guest" value="Tom McCarthy, founder of JubJub" />
              <Fact label="Listed on the episode" value="Tom, Jub Jub" />
              <Fact label="Host" value="Zaal" />
              <Fact label="Recorded" value={recorded ?? '8 December 2026'} />
              <Fact label="Length" value={minutes ? `${minutes} minutes` : '23 minutes'} />
              <Fact label="Archive transcript" value="Pending" />
            </dl>
            <p className="mt-6 max-sm:mt-4">
              The video is the source. This page does not quote the conversation, because
              the written transcript is not on the archive yet.
            </p>
            <div className="mt-6 max-sm:mt-4 flex flex-wrap gap-3 [&>a]:whitespace-nowrap">
              <Link
                href={episodeHref}
                className={`inline-flex min-h-[54px] max-sm:min-h-12 items-center justify-center rounded-xl bg-[#f5a623] px-6 text-[17px] max-sm:text-[16px] font-extrabold text-[#0a1628] transition hover:bg-[#ffbd4a] ${focusRing}`}
              >
                Watch episode {episodeNumber ?? 33}
              </Link>
              {youtubeUrl ? (
                <a
                  href={youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex min-h-[54px] max-sm:min-h-12 items-center justify-center rounded-xl bg-[#16243a] px-6 text-[17px] max-sm:text-[16px] font-extrabold text-white transition hover:bg-[#22334d] ${focusRing}`}
                >
                  Open on YouTube
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </Section>

      <Section id="experiment" eyebrow="Proposed" title="Playback and payout experiment">
        <p>
          The proposal is to play one BCZ YapZ episode in a JubJub player, so a viewer
          pays per second of watch and a split can pay a collaborator from that same
          earning. The public JubJub SDK is the tool that would do it. This site has not
          installed that SDK. No price, split, or revenue figure is set, and nothing here
          promises that a payout will happen.
        </p>
        <ol className="mt-8 max-sm:mt-5 border-t border-white/15">
          <Step n="1" title="Choose one published episode">
            One replay, not the whole archive. Episode 33 is the conversation with Tom.
            It is not registered with JubJub.
          </Step>
          <Step n="2" title="Register the video with JubJub">
            JubJub says an upload is signed and tied to a wallet address. Whose wallet, and
            how a split would be written, is still to be agreed.
          </Step>
          <Step n="3" title="Embed the SDK on a page we control">
            Their developer page says to drop in two lines of code next to an existing video.
            Those lines are not on bczyapz.com.
          </Step>
          <Step n="4" title="A viewer pays only for seconds watched">
            Public JubJub docs describe USDC on Base, charged for seconds actually
            played. The SDK readme says a viewer with no wallet sees a gate over the paused
            video, not a charge. This step does not exist here yet.
          </Step>
        </ol>
      </Section>

      <Section id="dj-zao" eyebrow="Proposed" title="DJ ZAO audiovisual pilot">
        <p>
          <a
            href="https://dj.thezao.com"
            target="_blank"
            rel="noopener noreferrer"
            className={`text-[#f5a623] underline decoration-[#f5a623]/40 underline-offset-4 hover:decoration-[#f5a623] ${focusRing}`}
          >
            DJ ZAO
            <span className="sr-only"> (opens in a new tab)</span>
          </a>{' '}
          is the DJ that only plays ZAO artists: two decks, mixing, effects and streaming
          in the browser. The proposed pilot is a visual music piece that could use JubJub
          video payments. The documented JubJub product is video. This page does not claim
          that a music-only file can pay out.
        </p>
        <p>
          No artist has been cleared for a JubJub payout through this page. Any pilot would
          need each artist&apos;s written OK before their music is used. The pilot is not
          built, and it is not a license to use a track.
        </p>
      </Section>

      <Section id="sparkz" eyebrow="Possible later" title="Sparkz, if a later build wants it">
        <p>
          <a
            href="https://trysparkz.com"
            target="_blank"
            rel="noopener noreferrer"
            className={`text-[#f5a623] underline decoration-[#f5a623]/40 underline-offset-4 hover:decoration-[#f5a623] ${focusRing}`}
          >
            Sparkz
            <span className="sr-only"> (opens in a new tab)</span>
          </a>{' '}
          is where The ZAO&apos;s projects live. A Hearth is a project&apos;s home on Sparkz. A
          Spark is anything that grows a Hearth: a bounty, a show, a drop, a release or a
          collab. One proposal is to try JubJub inside a later Sparkz build, so
          a video drop could carry a collaborator split.
        </p>
        <p>
          Sparkz does not do that today. JubJub is not connected to it. There is no date,
          no shared account, and no agreement that a Spark will use JubJub. It stays a
          possible future integration.
        </p>
      </Section>

      <Section id="pilot" eyebrow="Proposed" title="Episode 33 pilot: how it would be tested">
        <p>
          Nothing below has started. Each step waits for the one before it, and every
          step that touches money waits for a written yes from both Tom and Zaal.
        </p>
        <ol className="mt-8 max-sm:mt-5 border-t border-white/15">
          <Step n="1" title="Guest consent first">
            Tom agrees in writing that episode 33 may be used in the test, which version
            of the video, and that he can ask for it to come down at any time.
          </Step>
          <Step n="2" title="Test network before real money">
            The SDK readme says an integration that leaves out the network setting runs
            on mainnet and moves real USDC. The pilot sets the test network (Base
            Sepolia) on a private preview page that search engines do not list.
          </Step>
          <Step n="3" title="Wallet, split and fee agreed in writing">
            Whose wallet the video is signed to, who is on the split, and what fee JubJub
            takes are written down before any real payment is switched on.
          </Step>
          <Step n="4" title="Viewer safeguards">
            A viewer only pays after choosing to. No payment prompt on any other page of
            this archive, and the free YouTube link stays on this page.
          </Step>
          <Step n="5" title="Stop and review">
            Tom and Zaal review the test together before anything goes on mainnet, and
            either of them can stop it.
          </Step>
        </ol>
      </Section>

      <Section id="questions" eyebrow="For Tom" title="Questions for Tom">
        <p>
          These are the open technical questions. Answers here decide whether the pilot
          goes ahead.
        </p>
        <ul className="mt-6 max-sm:mt-4 list-disc space-y-3 pl-6">
          <li>Which wallet should episode 33 be signed to: yours, Zaal&apos;s, or a shared one?</li>
          <li>How is a split set up, and can it be changed after the video is registered?</li>
          <li>What fee applies to settled revenue for a pilot like this one?</li>
          <li>Is the test network the right place to start, and does it behave like mainnet?</li>
          <li>Does JubJub support audio-only music, or only video, for the DJ ZAO idea?</li>
          <li>What does a viewer see on a phone the first time they meet the player?</li>
          <li>Is anything on this page wrong about JubJub? Tell us and we will correct it.</li>
        </ul>
      </Section>

      <Section id="roadmap" eyebrow="Collaboration roadmap" title="Where the work stands">
        <p>
          Status is written on each item. Color is only a second cue. Completed means it
          already happened. Proposed means it is an idea, not a build. Pending means it
          is still open and not decided.
        </p>
        <div className="mt-8 max-sm:mt-5 grid gap-8 max-sm:gap-5 lg:grid-cols-3">
          <Roadmap
            status="Completed"
            items={[
              'Episode 33 was recorded on 8 December 2026 and published on YouTube.',
              "JubJub's public site, pricing page, developer docs and open-source SDK exist. They are JubJub's product, not an integration on this archive.",
            ]}
          />
          <Roadmap
            status="Proposed"
            items={[
              'One BCZ YapZ replay in a JubJub player, with per-second USDC payouts and a split still to be agreed.',
              "A DJ ZAO audiovisual pilot, only if the picture fits JubJub's video path and the artists agree.",
              'A later Sparkz surface that could carry a video split.',
            ]}
          />
          <Roadmap
            status="Pending"
            items={[
              'The written transcript for episode 33 on this archive.',
              'A published fee percentage, the wallet a piece would be signed to, and whether audio-only music is supported. JubJub has not confirmed those for this collaboration.',
              'Installing a player, setting a price, or connecting a wallet on bczyapz.com.',
            ]}
          />
        </div>
      </Section>

      <Section id="resources" eyebrow="Public sources" title="JubJub and developer resources">
        <ul className="divide-y divide-white/10 border-y border-white/10">
          {resources.map((item) => (
            <li key={item.href} className="py-5">
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`text-[25px] max-sm:text-[19px] font-extrabold tracking-[-0.035em] hover:text-[#f5a623] ${focusRing}`}
              >
                {item.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <p className="mt-1 text-[17px] max-sm:text-[16px] leading-relaxed text-white/80">{item.note}</p>
            </li>
          ))}
          {youtubeUrl ? (
            <li className="py-5">
              <a
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`text-[25px] max-sm:text-[19px] font-extrabold tracking-[-0.035em] hover:text-[#f5a623] ${focusRing}`}
              >
                Episode {episodeNumber ?? 33} on YouTube
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <p className="mt-1 text-[17px] max-sm:text-[16px] leading-relaxed text-white/80">
                The recording with Tom. The archive page is the same video, at{' '}
                <Link href={episodeHref} className={`text-[#f5a623] hover:underline ${focusRing}`}>
                  {episodeHref}
                </Link>
                .
              </p>
            </li>
          ) : null}
        </ul>
        <p className="mt-8 max-sm:mt-5">
          This page stays marked in development until a player is actually running and
          the terms are written down. Until then, treat every payout, split and
          integration above as a proposal.
        </p>
        <p>
          <Link href="/" className={`font-bold text-[#f5a623] underline decoration-2 underline-offset-4 hover:text-white ${focusRing}`}>
            All episodes
          </Link>
        </p>
      </Section>
      <FollowFooter />
    </main>
  )
}

function Section({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string
  eyebrow: string
  title: string
  children: ReactNode
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-6 px-5">
      <div className="mx-auto grid max-w-[1240px] gap-x-16 gap-y-7 max-sm:gap-y-4 border-t border-white/15 py-14 max-sm:py-8 lg:grid-cols-[4fr_8fr] lg:py-20">
        <div>
          <h2
            id={`${id}-heading`}
            className="text-balance text-[clamp(34px,8vw,52px)] max-sm:text-[23px] sm:max-lg:text-[38px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-[0.98] tracking-[-0.045em] lg:sticky lg:top-8"
          >
            {title}
            <span className="mt-3 block text-[17px] max-sm:text-[16px] font-bold leading-normal tracking-normal text-[#f5a623]">{eyebrow}</span>
          </h2>
        </div>
        <div className="space-y-4 text-[18px] max-sm:text-[16px] leading-relaxed text-white/85">{children}</div>
      </div>
    </section>
  )
}

function Offer({ title, body }: { title: string; body: string }) {
  return (
    <article>
      <h3 className="text-[25px] max-sm:text-[19px] font-extrabold leading-tight tracking-[-0.035em] text-white">{title}</h3>
      <p className="mt-2 text-[17px] max-sm:text-[16px]">{body}</p>
    </article>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[15px] text-white/70">{label}</dt>
      <dd className="text-[19px] max-sm:text-[16px] font-bold leading-snug text-white">{value}</dd>
    </div>
  )
}

function Step({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return (
    <li className="grid grid-cols-[44px_1fr] gap-x-3 border-b border-white/15 py-6 max-sm:py-4 sm:grid-cols-[72px_1fr]">
      <span className="text-[56px] max-sm:text-[30px] font-bold leading-[0.8] text-[#f5a623] [font-family:var(--font-plate)]">{n}</span>
      <div>
        <h3 className="text-[25px] max-sm:text-[19px] font-extrabold leading-tight tracking-[-0.035em] text-white">{title}</h3>
        <p className="mt-2 text-[17px] max-sm:text-[16px]">{children}</p>
      </div>
    </li>
  )
}

function Roadmap({ status, items }: { status: 'Completed' | 'Proposed' | 'Pending'; items: string[] }) {
  const line =
    status === 'Completed' ? 'border-[#f5a623]' : status === 'Proposed' ? 'border-white/50' : 'border-dashed border-white/40'
  return (
    <article className={`border-t-[3px] pt-4 ${line}`}>
      <h3 className="text-[25px] max-sm:text-[19px] font-extrabold tracking-[-0.035em] text-white">{status}</h3>
      <ul className="mt-3 space-y-4 text-[17px] max-sm:text-[16px]">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </article>
  )
}

import type { Metadata } from 'next'
import { FollowFooter } from '@/app/_components/FollowFooter'
import { LoginBox } from './LoginBox'

export const metadata: Metadata = {
  title: 'Sign in - BCZ YapZ',
  robots: { index: false, follow: false },
}

/** Without this id there is no sign-in, so nobody can comment. */
const OPEN = Boolean(process.env.NEXT_PUBLIC_NEYNAR_CLIENT_ID)

export default function LoginPage() {
  return (
    <main className="bg-[#0a1628] text-white">
      <div className="mx-auto max-w-[1280px] px-5 pb-24 pt-14">
        <h1 className="max-w-[14em] text-[clamp(44px,9vw,88px)] font-extrabold leading-[0.95] tracking-[-0.05em]">
          {OPEN ? 'Join the talk.' : 'Comments are closed for now.'}
        </h1>
        <p className="mt-6 max-w-[34em] text-[19px] leading-relaxed text-white/85">
          {OPEN
            ? 'Sign in with Farcaster to comment on episodes. Admins and guest admins manage comments from here too.'
            : 'You can still watch every episode.'}
        </p>
        <div className="mt-8">
          {OPEN ? (
            <LoginBox />
          ) : (
            // A plain link, for the reason given in SiteNav.
            // eslint-disable-next-line @next/next/no-html-link-for-pages
            <a
              href="/#archive"
              className="inline-flex min-h-[54px] items-center rounded-xl bg-[#f5a623] px-6 text-[17px] font-extrabold text-[#0a1628] transition hover:bg-[#ffbd4a]"
            >
              See the episodes
            </a>
          )}
        </div>
      </div>
      <FollowFooter />
    </main>
  )
}

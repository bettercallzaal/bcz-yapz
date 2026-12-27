import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Not found - BCZ YapZ',
  robots: { index: false, follow: false },
}

const BUTTON = 'inline-flex min-h-[54px] max-sm:min-h-12 items-center rounded-xl px-6 text-[17px] max-sm:text-[16px] font-extrabold transition'
const QUIET = `${BUTTON} bg-[#16243a] text-white hover:bg-[#22334d]`

export default function NotFound() {
  return (
    <main className="bg-[#0a1628] text-white">
      <div className="mx-auto grid max-w-[1280px] gap-10 max-sm:gap-6 px-5 py-10 max-sm:py-6 lg:grid-cols-[7fr_5fr] lg:items-center lg:gap-14">
        <div>
          <p className="text-[19px] max-sm:text-[16px] font-bold text-[#f5a623]">404</p>
          <h1 className="mt-2 text-balance text-[clamp(48px,12vw,112px)] max-sm:text-[32px] sm:max-lg:text-[56px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-[0.92] tracking-[-0.06em]">
            That episode wandered off.
          </h1>
          <p className="mt-5 text-[19px] max-sm:text-[16px] leading-relaxed text-white/85">Every episode we have is on the home page.</p>
          <div className="mt-7 max-sm:mt-4 flex flex-wrap gap-3">
            <Link href="/" className={`${BUTTON} bg-[#f5a623] text-[#0a1628] hover:bg-[#ffbd4a]`}>
              All episodes
            </Link>
            <Link href="/live" className={QUIET}>
              Watch live
            </Link>
            <Link href="/feed.xml" prefetch={false} className={QUIET}>
              RSS
            </Link>
          </div>
        </div>
        <div className="overflow-hidden rounded-2xl">
          <Image
            src="/guest/seat-zaal.webp"
            alt="Zaal, laughing on a video call"
            width={520}
            height={650}
            priority
            sizes="(max-width: 1024px) 100vw, 500px"
            className="aspect-square max-sm:aspect-[4/3] h-auto w-full animate-breathe object-cover object-top max-sm:object-center motion-reduce:animate-none"
          />
        </div>
      </div>
    </main>
  )
}

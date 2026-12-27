'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { StartTime } from '@/app/[num]/StartTime'
import { nextScheduled, guestLink } from '@/lib/upcoming-state'
import type { Upcoming } from '@/lib/upcoming'

interface Props {
  upcoming: Upcoming[]
  initial: Upcoming | null
}

// /live is prerendered, so the build picks the first episode shown and the
// browser re-picks it, which drops a guest once their start time has passed.
export function LiveGuest({ upcoming, initial }: Props) {
  const [u, setU] = useState(initial)

  useEffect(() => {
    const pick = () => setU(nextScheduled(upcoming, Date.now()))
    pick()
    const id = setInterval(pick, 1000)
    return () => clearInterval(id)
  }, [upcoming])

  // A guest also drops off once their show starts, so this must stay true mid-stream.
  if (!u) {
    return (
      <div className="mb-6 max-sm:mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-y border-white/15 py-3">
        <p className="text-[18px] max-sm:text-[16px] font-semibold">The next guest has not been announced yet.</p>
        <Link
          href="/subscribe"
          className="inline-flex min-h-11 items-center text-[17px] max-sm:text-[16px] font-bold text-[#f5a623] hover:text-white"
        >
          Ways to follow the show
        </Link>
      </div>
    )
  }

  return (
    <div className="mb-10 max-sm:mb-6">
      {u.thumbnail ? (
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-black">
          <Image
            src={u.thumbnail}
            alt={`BCZ YapZ episode ${u.episode} with ${u.guest}`}
            fill
            priority
            sizes="(min-width: 1152px) 1152px, 100vw"
            className="object-cover"
          />
        </div>
      ) : null}

      <div className="mt-6 max-sm:mt-4 grid grid-cols-1 gap-6 max-sm:gap-4 md:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          <p className="text-[17px] max-sm:text-[16px] font-semibold text-[#f5a623]">
            Episode {u.episode}
          </p>
          <h2 className="mt-2 text-balance text-[clamp(32px,7vw,56px)] max-sm:text-[23px] sm:max-lg:text-[38px] max-sm:leading-[1.08] max-sm:tracking-[-0.035em] font-extrabold leading-none tracking-[-0.045em] text-white">{u.title}</h2>
          {u.summary ? (
            <p className="mt-4 text-[18px] max-sm:text-[16px] leading-relaxed text-white/85">{u.summary}</p>
          ) : null}
          {u.guest_links.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-3 text-[16px]">
              {u.guest_links.map((entry) => guestLink(entry, u.guest)).map(({ url, label }) => (
                <a
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center rounded-xl bg-[#16243a] px-5 font-bold text-white transition hover:bg-[#22334d]"
                >
                  {label}
                </a>
              ))}
            </div>
          ) : null}
        </div>
        <StartTime startsAt={u.starts_at} durationMin={u.duration_min} />
      </div>
    </div>
  )
}

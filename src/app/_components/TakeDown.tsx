'use client'

import { usePathname } from 'next/navigation'
import { GUEST_EMAIL, SITE_URL } from '@/lib/config'

/** The email somebody sends to have their content taken down. It names the page they were on. */
export function takeDownMail(path: string): string {
  const subject = 'Please take down my content on BCZ YapZ'
  const body = `Hi Zaal,\n\nPlease take down my content on BCZ YapZ.\n\nPage: ${SITE_URL}${path}\nWhat to take down:\nMy name:\n`
  return `mailto:${GUEST_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

/** On every page, for anyone (Zaal, 31 Dec 2026: "we should also have a button where anyone can press"). */
export function TakeDown() {
  const path = usePathname() ?? '/'
  return (
    <div className="mx-auto mt-10 max-sm:mt-6 flex max-w-[1240px] flex-wrap items-center gap-x-5 gap-y-3 border-t border-white/15 pt-6">
      <p className="text-[16px] text-white/85">
        Are you in an episode and want it taken down? Write to{' '}
        <span className="break-all font-semibold text-white">{GUEST_EMAIL}</span>
      </p>
      <a
        href={takeDownMail(path)}
        className="inline-flex min-h-11 items-center rounded-xl border border-white/40 px-5 text-[16px] font-bold text-white hover:border-[#f5a623] hover:text-[#f5a623]"
      >
        Ask to take it down
      </a>
    </div>
  )
}

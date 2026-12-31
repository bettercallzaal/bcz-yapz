import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { FollowFooter } from '@/app/_components/FollowFooter'
import { takeDownMail } from '@/app/_components/TakeDown'
import { GUEST_EMAIL } from '@/lib/config'

vi.mock('next/navigation', () => ({ usePathname: () => '/ep/30' }))

describe('take down button', () => {
  it('is in the footer every page shares, and names the page', () => {
    const html = renderToStaticMarkup(<FollowFooter />)
    expect(html).toContain('Ask to take it down')
    expect(decodeURIComponent(html)).toContain('Page: https://bczyapz.com/ep/30')
  })

  it('writes to the one guest email', () => {
    expect(takeDownMail('/')).toMatch(new RegExp(`^mailto:${GUEST_EMAIL.replace(/\./g, '\\.')}\\?subject=`))
  })
})

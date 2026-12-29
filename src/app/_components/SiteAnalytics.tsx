'use client'

import { Analytics } from '@vercel/analytics/next'
import { withoutSecrets } from '@/lib/analytics'

export function SiteAnalytics() {
  return <Analytics beforeSend={withoutSecrets} />
}

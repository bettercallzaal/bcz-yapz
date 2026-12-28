import { redirect } from 'next/navigation'
import { SHOW_COVER_LARGE } from '@/lib/covers'

/** The feed used to give out this address, and some apps still ask for it. */
export function GET() {
  redirect(SHOW_COVER_LARGE)
}

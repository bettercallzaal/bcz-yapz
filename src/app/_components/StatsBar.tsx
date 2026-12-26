import type { Episode } from '@/lib/types'
import { showStats } from '@/lib/archive'

interface StatsBarProps {
  episodes: Episode[]
}

export function StatsBar({ episodes }: StatsBarProps) {
  const stats = showStats(episodes)

  return (
    <section className="border-y border-white/10 bg-[#0a1628]/80 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="text-center sm:text-left">
            <div className="text-3xl font-bold text-[#f5a623] sm:text-4xl">
              {s.value}
            </div>
            <div className="mt-1 text-xs uppercase tracking-wider text-white/55 sm:text-sm">
              {s.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

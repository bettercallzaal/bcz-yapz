'use client'

interface TopicChipsProps {
  topics: string[]
  active: string | null
  onSelect: (topic: string | null) => void
  counts: Record<string, number>
  totalEpisodes: number
}

export function TopicChips({
  topics,
  active,
  onSelect,
  counts,
  totalEpisodes,
}: TopicChipsProps) {
  return (
    <div className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none]">
      <ul className="flex flex-nowrap gap-2 text-[15px] font-semibold">
        <li>
          <button
            type="button"
            onClick={() => onSelect(null)}
            className={`min-h-11 whitespace-nowrap rounded-full px-4 transition ${
              active === null
                ? 'bg-[#f5a623] text-[#0a1628]'
                : 'bg-[#16243a] text-white/80 hover:bg-[#22334d] hover:text-white'
            }`}
          >
            All ({totalEpisodes})
          </button>
        </li>
        {topics.map((topic) => (
          <li key={topic}>
            <button
              type="button"
              onClick={() => onSelect(topic)}
              className={`min-h-11 whitespace-nowrap rounded-full px-4 transition ${
                active === topic
                  ? 'bg-[#f5a623] text-[#0a1628]'
                  : 'bg-[#16243a] text-white/80 hover:bg-[#22334d] hover:text-white'
              }`}
            >
              {topic.replace(/-/g, ' ')} ({counts[topic] ?? 0})
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

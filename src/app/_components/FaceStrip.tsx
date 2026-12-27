import Image from 'next/image'

/** Faces from the calls, drifting past. Said twice so the loop has no seam. Decoration: the page names everyone. */
export function FaceStrip({ faces, back = false }: { faces: string[]; back?: boolean }) {
  return (
    <div aria-hidden="true" className="overflow-hidden">
      <div
        className={`flex w-max animate-drift hover:[animation-play-state:paused] motion-reduce:animate-none ${back ? '[animation-direction:reverse]' : ''}`}
      >
        {[...faces, ...faces].map((src, i) => (
          <div key={i} className="relative mr-2 h-[150px] w-[210px] max-sm:h-[92px] max-sm:w-[128px] overflow-hidden rounded-xl bg-black lg:h-[190px] lg:w-[270px]">
            <Image src={src} alt="" fill loading="eager" sizes="270px" className="object-cover" />
          </div>
        ))}
      </div>
    </div>
  )
}

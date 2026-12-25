import { aboutCopy } from '../constants/content'

export function PortraitPlate() {
  const { portrait, figure } = aboutCopy

  return (
    <figure>
      <div className="aspect-[4/5] overflow-hidden rounded-3xl bg-surface-2 ring-1 ring-black/5 dark:ring-white/10">
        <img
          src={portrait.src}
          alt={portrait.alt}
          width={portrait.width}
          height={portrait.height}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="h-full w-full object-cover"
        />
      </div>

      <figcaption className="mt-3 text-sm text-muted">{figure.caption}</figcaption>
    </figure>
  )
}

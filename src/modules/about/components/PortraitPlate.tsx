import { aboutCopy } from '../constants/content'

/**
 * Portrait: the committed 800×1000 (4:5) photo at /images/me.jpg, rendered as
 * a rounded image with explicit dimensions (no CLS) and high priority since it
 * is the one above-the-fold image on About.
 */
export function PortraitPlate() {
  const { portrait, figure } = aboutCopy

  return (
    <figure>
      <div className="aspect-[4/5] overflow-hidden rounded-panel border border-border bg-surface-2">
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

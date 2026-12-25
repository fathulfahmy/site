import { aboutCopy } from '../constants/content'

/**
 * Portrait: a simple 4:5 rounded image with explicit dimensions (no CLS) and
 * high priority since it is the one above-the-fold image on About.
 *
 * TODO(placeholder): /images/me.jpg is an art-directed "FF" monogram plate
 * until a real photo is supplied. Swap that one file; the markup, dimensions
 * (4:5) and alt text stay as they are.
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

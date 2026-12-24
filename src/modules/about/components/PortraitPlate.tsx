import { aboutCopy } from '../constants/content'

/**
 * Editorial portrait plate: a 4:5 framed image with an offset accent hairline
 * (a print "second impression" behind the frame) and a mono figure caption.
 * Explicit 800×1000 dimensions reserve the box, so the page has no layout
 * shift, and this is the one above-the-fold image loaded with high priority.
 *
 * TODO(placeholder): /images/me.jpg is an art-directed "FF" monogram plate
 * until a real photo is supplied. Swap that one file; the markup, dimensions
 * (4:5) and alt text stay as they are.
 */
export function PortraitPlate() {
  const { portrait, figure } = aboutCopy

  return (
    <figure>
      <div className="relative">
        <div
          aria-hidden="true"
          className="absolute top-3 left-3 h-full w-full rounded-card border border-accent"
        />
        <div className="relative aspect-[4/5] overflow-hidden rounded-card border border-border bg-surface-2">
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
      </div>

      <figcaption className="mt-6 flex flex-wrap items-baseline gap-x-2 gap-y-1 border-t border-border pt-3 font-mono text-mono font-semibold text-muted uppercase">
        <span className="text-accent-text">{figure.index}</span>
        <span aria-hidden="true">—</span>
        <span>{figure.caption}</span>
      </figcaption>
    </figure>
  )
}

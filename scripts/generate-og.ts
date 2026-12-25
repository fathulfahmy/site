// Build-time visual asset generator for the monochrome Airbnb-style design.
//
// Renders every image from one shared system (white / zinc surfaces, black ink,
// Geist sans type, simple geometric marks) using satori -> SVG ->
// @resvg/resvg-js -> PNG. Fonts are real Fontsource files from node_modules;
// nothing is fetched at build time and no system fonts are used.
//
// Outputs:
//   public/og/{home,work,about,contact,work-<slug>}.png   1200x630  share cards (always regenerated)
//   public/images/work/<slug>.png                          1200x750  typographic placeholder covers
//   public/images/me.jpg                                   800x1000  placeholder portrait
//
// Placeholder policy (spec section 3.4):
//   - Covers and the portrait are placeholders marked TODO(placeholder) below. The portrait is
//     committed; covers are git-ignored and rebuilt on demand.
//   - Replacing public/images/work/<slug>.png or public/images/me.jpg with a real asset is
//     preserved across builds: a swappable file is only regenerated when it is missing, when it
//     still matches the hash of the last file this script generated, or when `--force` / OG_FORCE=1
//     is passed. `pnpm og -- --force` rewrites everything.
//
// Runs with Node's native TypeScript type stripping: erasable syntax only, no enums/namespaces.
import { Resvg } from '@resvg/resvg-js'
import { createHash } from 'node:crypto'
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import satori, { type Font } from 'satori'
import sharp from 'sharp'

import { site, staticOgCopy } from '../src/content/site.ts'
import { type ActionKind, type Work, formatWorkNumber, workEntries } from '../src/content/work.ts'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const PUBLIC_DIR = path.join(ROOT, 'public')
const OG_DIR = path.join(PUBLIC_DIR, 'og')
const COVERS_DIR = path.join(PUBLIC_DIR, 'images', 'work')
const PORTRAIT_PATH = path.join(PUBLIC_DIR, 'images', 'me.jpg')
const MANIFEST_PATH = path.join(ROOT, 'node_modules', '.cache', 'portfolio-og', 'manifest.json')

const OG_WIDTH = 1200
const OG_HEIGHT = 630
const COVER_WIDTH = 1200
const COVER_HEIGHT = 750
const PORTRAIT_WIDTH = 800
const PORTRAIT_HEIGHT = 1000

// Monochrome palette from Tailwind's black/white/zinc shades.
const C = {
  bg: '#ffffff',
  surface: '#fafafa',
  soft: '#f4f4f5',
  border: '#e4e4e7',
  muted: '#71717a',
  ink: '#18181b',
  inverse: '#ffffff',
} as const

const FONT = {
  sans: 'Geist',
} as const

// Fontsource ships Geist Variable as a single woff2; satori 0.67 decodes it natively.
const GEIST_FILE = 'node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2'

function loadFonts(): Font[] {
  const data = readFileSync(path.join(ROOT, GEIST_FILE))
  return [
    { name: FONT.sans, data, weight: 400, style: 'normal' },
    { name: FONT.sans, data, weight: 600, style: 'normal' },
    { name: FONT.sans, data, weight: 700, style: 'normal' },
  ]
}

// ---------------------------------------------------------------------------
// Tiny element helpers (satori takes React-element-shaped plain objects; no JSX in a .ts file)
// ---------------------------------------------------------------------------

type StyleMap = Record<string, string | number | undefined>

interface El {
  type: string
  props: {
    style: StyleMap
    children: unknown
  }
}

function h(type: string, style: StyleMap, ...children: unknown[]): El {
  const kids = children.filter((child) => child !== null && child !== undefined && child !== false)
  return {
    type,
    props: {
      style,
      children: kids.length === 0 ? [] : kids.length === 1 ? kids[0] : kids,
    },
  }
}

function line(width: number | string, height: number, color: string, style: StyleMap = {}): El {
  return h('div', { width, height, backgroundColor: color, ...style })
}

/** Bold sans wordmark: "Fathul Fahmy". */
function wordmark(size: number, color: string = C.ink): El {
  return h(
    'div',
    {
      display: 'flex',
      alignItems: 'baseline',
      fontFamily: FONT.sans,
      fontWeight: 700,
      fontSize: size,
      letterSpacing: -0.04 * size,
      lineHeight: 1,
      color,
    },
    site.name,
  )
}

/**
 * Shared monochrome geometric mark: one shape per primary-action kind.
 * website = circle, npm = stacked bars, marketplace = diamond, source = grid.
 */
function geometricMark(kind: ActionKind, size: number): El {
  const root = (children: El[]): El =>
    h('div', { position: 'relative', width: size, height: size, flexShrink: 0 }, ...children)

  switch (kind) {
    case 'website': {
      return root([
        h('div', {
          position: 'absolute',
          top: size * 0.04,
          left: size * 0.04,
          width: size * 0.92,
          height: size * 0.92,
          borderRadius: '50%',
          border: `1px solid ${C.border}`,
        }),
        h('div', {
          position: 'absolute',
          top: size * 0.16,
          left: size * 0.16,
          width: size * 0.68,
          height: size * 0.68,
          borderRadius: '50%',
          backgroundColor: C.ink,
        }),
        h('div', {
          position: 'absolute',
          top: size * 0.2,
          left: size * 0.62,
          width: size * 0.14,
          height: size * 0.14,
          borderRadius: '50%',
          backgroundColor: C.inverse,
        }),
      ])
    }
    case 'npm': {
      const widths = [1, 0.74, 0.88, 0.58]
      const barHeight = size * 0.13
      const gap = size * 0.075
      const usable = size * 0.78
      return root(
        widths.map((ratio, index) =>
          h('div', {
            position: 'absolute',
            left: size * 0.11,
            top: size * 0.11 + index * (barHeight + gap),
            width: usable * ratio,
            height: barHeight,
            borderRadius: barHeight / 2,
            backgroundColor: index === widths.length - 1 ? C.muted : C.ink,
          }),
        ),
      )
    }
    case 'marketplace': {
      return root([
        h('div', {
          position: 'absolute',
          top: size * 0.24,
          left: size * 0.24,
          width: size * 0.52,
          height: size * 0.52,
          border: `${Math.max(2, size * 0.025)}px solid ${C.ink}`,
          borderRadius: size * 0.06,
          transform: 'rotate(45deg)',
          boxSizing: 'border-box',
        }),
        h('div', {
          position: 'absolute',
          top: size * 0.43,
          left: size * 0.43,
          width: size * 0.14,
          height: size * 0.14,
          borderRadius: size * 0.03,
          backgroundColor: C.ink,
          transform: 'rotate(45deg)',
        }),
      ])
    }
    case 'source': {
      const gap = size * 0.06
      const usable = size * 0.8
      const start = size * 0.1
      const cell = (usable - gap * 3) / 4
      const cells: El[] = []
      for (let row = 0; row < 4; row += 1) {
        for (let col = 0; col < 4; col += 1) {
          const index = row * 4 + col
          const isSolid = index % 5 === 0 || row + col === 3
          const style: StyleMap = {
            position: 'absolute',
            top: start + row * (cell + gap),
            left: start + col * (cell + gap),
            width: cell,
            height: cell,
            borderRadius: cell * 0.22,
            boxSizing: 'border-box',
          }
          if (isSolid) style.backgroundColor = C.ink
          else style.border = `1.5px solid ${C.border}`
          cells.push(h('div', style))
        }
      }
      return root(cells)
    }
  }
}

// ---------------------------------------------------------------------------
// Type fitting
// ---------------------------------------------------------------------------

interface TitleTier {
  /** Titles up to this many characters (inclusive) use this size. Omit for the fallback tier. */
  maxLength?: number
  size: number
}

const OG_TITLE_TIERS: readonly TitleTier[] = [
  { maxLength: 10, size: 92 },
  { maxLength: 16, size: 80 },
  { maxLength: 22, size: 68 },
  { maxLength: 30, size: 56 },
  { size: 46 },
]

const COVER_TITLE_TIERS: readonly TitleTier[] = [
  { maxLength: 8, size: 96 },
  { maxLength: 12, size: 86 },
  { maxLength: 18, size: 74 },
  { maxLength: 24, size: 62 },
  { size: 54 },
]

/** Picks the first title tier whose length limit fits, or the tier marked as fallback. */
function titleSize(title: string, tiers: readonly TitleTier[]): number {
  const length = title.length
  const tier = tiers.find((item) => item.maxLength === undefined || length <= item.maxLength)
  if (!tier) throw new Error('Title tiers must include a fallback entry without maxLength')
  return tier.size
}

// ---------------------------------------------------------------------------
// Copy / metadata
// ---------------------------------------------------------------------------

const KIND_LABEL: Record<ActionKind, string> = {
  website: 'Website',
  npm: 'npm package',
  marketplace: 'VS Code extension',
  source: 'Source',
}

const TOTAL_LABEL = formatWorkNumber(workEntries.length)

// ---------------------------------------------------------------------------
// Shared plate scaffold / header / footer helpers
// ---------------------------------------------------------------------------

interface PlateScaffoldOptions {
  width: number
  height: number
  padding: string
  background?: string
}

/** Root plate: clean monochrome field with bold sans typography. */
function plateScaffold(
  { width, height, padding, background = C.bg }: PlateScaffoldOptions,
  ...children: El[]
): El {
  return h(
    'div',
    {
      position: 'relative',
      width,
      height,
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: background,
      color: C.ink,
      fontFamily: FONT.sans,
      padding,
      boxSizing: 'border-box',
    },
    ...children,
  )
}

interface LabelTextOptions {
  fontSize: number
  letterSpacing?: number
  color?: string
  weight?: number
  lineHeight?: number
}

/** One line of muted sans metadata. */
function labelText(
  text: string,
  { fontSize, letterSpacing = 0, color = C.muted, weight = 500, lineHeight }: LabelTextOptions,
): El {
  const style: StyleMap = {
    display: 'flex',
    fontFamily: FONT.sans,
    fontWeight: weight,
    fontSize,
    letterSpacing,
    color,
  }
  if (lineHeight !== undefined) style.lineHeight = lineHeight
  return h('div', style, text)
}

interface PlateHeaderOptions {
  left: El
  right: El
  paddingBottom?: number
  border?: boolean
}

/** Top row: identity block on the left, running label on the right. */
function plateHeader({ left, right, paddingBottom, border = true }: PlateHeaderOptions): El {
  const style: StyleMap = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  }
  if (paddingBottom !== undefined) style.paddingBottom = paddingBottom
  if (border) style.borderBottom = `1px solid ${C.border}`
  return h('div', style, left, right)
}

interface PlateFooterOptions {
  left: El
  right: El
  paddingTop?: number
}

/** Bottom row: muted identity line on the left, path-only URL line on the right. */
function plateFooter({ left, right, paddingTop = 16 }: PlateFooterOptions): El {
  return h(
    'div',
    {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop,
      borderTop: `1px solid ${C.border}`,
    },
    left,
    right,
  )
}

/** Middle row: left content column beside the geometric mark. */
function plateBody(content: El, mark: El, gap: number): El {
  return h(
    'div',
    {
      display: 'flex',
      flexGrow: 1,
      alignItems: 'center',
      justifyContent: 'space-between',
      gap,
    },
    content,
    mark,
  )
}

function plateEyebrow(label: string, marginBottom: number): El {
  return h(
    'div',
    {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      marginBottom,
    },
    h('div', { width: 10, height: 10, borderRadius: '50%', backgroundColor: C.ink }),
    labelText(label, { fontSize: 18, weight: 600, letterSpacing: 1.4, color: C.muted }),
  )
}

// ---------------------------------------------------------------------------
// OG plate (1200x630)
// ---------------------------------------------------------------------------

interface OgSpec {
  /** Filename inside public/og/. */
  file: string
  eyebrow: string
  title: string
  subtitle: string
  /** Path-only URL line, e.g. "/work/kintool". Never a deployment host. */
  url: string
  mark: ActionKind
}

function buildOgPlate(spec: OgSpec): El {
  return plateScaffold(
    { width: OG_WIDTH, height: OG_HEIGHT, padding: '48px 64px 42px' },
    plateHeader({
      paddingBottom: 20,
      left: wordmark(30),
      right: labelText('Portfolio', { fontSize: 18, weight: 600 }),
    }),
    plateBody(
      h(
        'div',
        { display: 'flex', flexDirection: 'column', maxWidth: 800 },
        plateEyebrow(spec.eyebrow, 18),
        h(
          'div',
          {
            display: 'flex',
            fontFamily: FONT.sans,
            fontWeight: 700,
            fontSize: titleSize(spec.title, OG_TITLE_TIERS),
            letterSpacing: -0.04 * titleSize(spec.title, OG_TITLE_TIERS),
            lineHeight: 1.02,
            color: C.ink,
          },
          spec.title,
        ),
        h(
          'div',
          {
            display: 'flex',
            fontFamily: FONT.sans,
            fontWeight: 400,
            fontSize: 23,
            lineHeight: 1.4,
            color: C.muted,
            marginTop: 20,
            maxWidth: 640,
          },
          spec.subtitle,
        ),
      ),
      geometricMark(spec.mark, 176),
      40,
    ),
    plateFooter({
      paddingTop: 18,
      left: labelText(`${site.name} · ${site.role}`, { fontSize: 16 }),
      right: labelText(spec.url, { fontSize: 16, color: C.ink, weight: 600 }),
    }),
  )
}

function ogSpecs(): OgSpec[] {
  const staticPages: OgSpec[] = [
    {
      file: 'home.png',
      eyebrow: staticOgCopy.home.eyebrow,
      title: staticOgCopy.home.title,
      subtitle: staticOgCopy.home.subtitle,
      url: '/',
      mark: 'website',
    },
    {
      file: 'work.png',
      eyebrow: `${staticOgCopy.work.title} · ${TOTAL_LABEL} projects`,
      title: staticOgCopy.work.title,
      subtitle: staticOgCopy.work.subtitle,
      url: '/work',
      mark: 'source',
    },
    {
      file: 'about.png',
      eyebrow: staticOgCopy.about.eyebrow,
      title: staticOgCopy.about.title,
      subtitle: staticOgCopy.about.subtitle,
      url: '/about',
      mark: 'marketplace',
    },
    {
      file: 'contact.png',
      eyebrow: staticOgCopy.contact.eyebrow,
      title: staticOgCopy.contact.title,
      subtitle: staticOgCopy.contact.subtitle,
      url: '/contact',
      mark: 'npm',
    },
  ]

  const workPages: OgSpec[] = workEntries.map((entry, index) => ({
    file: `work-${entry.slug}.png`,
    eyebrow: `${KIND_LABEL[entry.action.kind]} · ${formatWorkNumber(index + 1)} / ${TOTAL_LABEL}`,
    title: entry.title,
    subtitle: entry.tagline,
    url: `/work/${entry.slug}`,
    mark: entry.action.kind,
  }))

  return [...staticPages, ...workPages]
}

// ---------------------------------------------------------------------------
// Work cover plate (1200x750) — TODO(placeholder): typographic placeholders only.
// Real screenshots replace public/images/work/<slug>.png at the same path; see the
// placeholder policy at the top of this file.
// ---------------------------------------------------------------------------

function buildCoverPlate(entry: Work, index: number): El {
  const position = formatWorkNumber(index + 1)
  const kind = KIND_LABEL[entry.action.kind]
  const meta = entry.language ? `${kind} · ${entry.language}` : kind
  return plateScaffold(
    { width: COVER_WIDTH, height: COVER_HEIGHT, padding: '42px 58px 36px', background: C.surface },
    plateHeader({
      paddingBottom: 18,
      left: labelText('Selected work', { fontSize: 18, weight: 600 }),
      right: labelText(`${position} / ${TOTAL_LABEL}`, {
        fontSize: 18,
        weight: 600,
        color: C.ink,
      }),
    }),
    plateBody(
      h(
        'div',
        { display: 'flex', flexDirection: 'column', maxWidth: 780 },
        plateEyebrow(meta, 20),
        h(
          'div',
          {
            display: 'flex',
            fontFamily: FONT.sans,
            fontWeight: 700,
            fontSize: titleSize(entry.title, COVER_TITLE_TIERS),
            letterSpacing: -0.04 * titleSize(entry.title, COVER_TITLE_TIERS),
            lineHeight: 1.02,
            color: C.ink,
          },
          entry.title,
        ),
        entry.tagline
          ? h(
              'div',
              {
                display: 'flex',
                fontFamily: FONT.sans,
                fontWeight: 400,
                fontSize: 23,
                lineHeight: 1.4,
                color: C.muted,
                marginTop: 18,
                maxWidth: 600,
              },
              entry.tagline,
            )
          : null,
      ),
      geometricMark(entry.action.kind, 228),
      44,
    ),
    plateFooter({
      paddingTop: 16,
      left: labelText(`${site.name} · Portfolio`, { fontSize: 15 }),
      right: labelText(`/work/${entry.slug}`, { fontSize: 15 }),
    }),
  )
}

// ---------------------------------------------------------------------------
// Portrait placeholder (800x1000, 4:5) — TODO(placeholder): replace with a real photo.
// The committed public/images/me.jpg is generated from this plate; a real photo placed at
// the same path is preserved by subsequent builds (see placeholder policy at top of file).
// ---------------------------------------------------------------------------

function buildPortraitPlate(): El {
  return plateScaffold(
    {
      width: PORTRAIT_WIDTH,
      height: PORTRAIT_HEIGHT,
      padding: '48px 54px 42px',
      background: C.soft,
    },
    plateHeader({
      border: false,
      left: labelText('Portrait', { fontSize: 17, weight: 600 }),
      right: labelText('FF / 01', { fontSize: 17, weight: 600 }),
    }),
    h(
      'div',
      {
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        flexGrow: 1,
        width: '100%',
      },
      h(
        'div',
        {
          display: 'flex',
          alignItems: 'baseline',
          fontFamily: FONT.sans,
          fontWeight: 700,
          fontSize: 320,
          letterSpacing: -0.06 * 320,
          lineHeight: 0.9,
          color: C.ink,
        },
        'FF',
      ),
      line(56, 4, C.ink, { marginTop: 18, marginBottom: 20, borderRadius: 2 }),
      labelText(site.name, { fontSize: 26, weight: 600, color: C.ink }),
      labelText(`${site.role} · ${site.location}`, {
        fontSize: 15,
        color: C.muted,
        weight: 500,
        letterSpacing: 0.6,
      }),
    ),
    plateFooter({
      paddingTop: 16,
      left: labelText('Portrait placeholder', { fontSize: 14, color: C.muted }),
      right: labelText('Replace /images/me.jpg', { fontSize: 14, color: C.muted }),
    }),
  )
}

// ---------------------------------------------------------------------------
// Rendering + output
// ---------------------------------------------------------------------------

async function toPng(node: El, width: number, height: number, fonts: Font[]): Promise<Buffer> {
  const svg = await satori(node as never, { width, height, fonts })
  const rendered = new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    font: { loadSystemFonts: false },
  }).render()
  return Buffer.from(rendered.asPng())
}

function sha256(buffer: Buffer): string {
  return createHash('sha256').update(buffer).digest('hex')
}

function readManifest(): Record<string, string> {
  if (!existsSync(MANIFEST_PATH)) return {}
  try {
    const parsed: unknown = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'))
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const manifest: Record<string, string> = {}
      for (const [key, value] of Object.entries(parsed)) {
        if (typeof value === 'string') manifest[key] = value
      }
      return manifest
    }
  } catch {
    // A corrupt manifest only means existing swappable files are treated as hand-placed assets.
  }
  return {}
}

function writeManifest(manifest: Record<string, string>): void {
  mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true })
  writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`)
}

function relativeToRoot(filePath: string): string {
  return path.relative(ROOT, filePath).replaceAll('\\', '/')
}

interface SwappableAsset {
  filePath: string
  render: () => Promise<Buffer>
}

async function main(): Promise<void> {
  const started = Date.now()
  const force = process.argv.includes('--force') || process.env.OG_FORCE === '1'
  const fonts = loadFonts()
  const manifest = readManifest()

  mkdirSync(OG_DIR, { recursive: true })
  mkdirSync(COVERS_DIR, { recursive: true })

  // 1. OG images: always regenerated so they always match the current template and content.
  const og = ogSpecs()
  const expectedOgFiles = new Set(og.map((spec) => spec.file))
  for (const file of readdirSync(OG_DIR)) {
    if (file.endsWith('.png') && !expectedOgFiles.has(file)) unlinkSync(path.join(OG_DIR, file))
  }
  for (const spec of og) {
    const png = await toPng(buildOgPlate(spec), OG_WIDTH, OG_HEIGHT, fonts)
    writeFileSync(path.join(OG_DIR, spec.file), png)
  }

  // 2. Swappable placeholders: covers + portrait. Regenerated when missing, when unchanged from
  // the last generated output, or when forced; a hand-replaced file is preserved.
  const swappable: SwappableAsset[] = [
    ...workEntries.map((entry, index) => ({
      filePath: path.join(COVERS_DIR, `${entry.slug}.png`),
      render: () => toPng(buildCoverPlate(entry, index), COVER_WIDTH, COVER_HEIGHT, fonts),
    })),
    {
      filePath: PORTRAIT_PATH,
      render: async () => {
        const png = await toPng(buildPortraitPlate(), PORTRAIT_WIDTH, PORTRAIT_HEIGHT, fonts)
        return sharp(png)
          .jpeg({ quality: 90, chromaSubsampling: '4:4:4', mozjpeg: true })
          .toBuffer()
      },
    },
  ]

  let generatedSwappable = 0
  let preservedSwappable = 0
  for (const asset of swappable) {
    const rel = relativeToRoot(asset.filePath)
    let existingHash: string | null = null
    if (existsSync(asset.filePath)) {
      existingHash = sha256(readFileSync(asset.filePath))
    }
    const isKnownGenerated = existingHash !== null && manifest[rel] === existingHash
    const shouldGenerate = force || existingHash === null || isKnownGenerated
    if (!shouldGenerate) {
      delete manifest[rel]
      preservedSwappable += 1
      continue
    }
    const bytes = await asset.render()
    mkdirSync(path.dirname(asset.filePath), { recursive: true })
    writeFileSync(asset.filePath, bytes)
    manifest[rel] = sha256(bytes)
    generatedSwappable += 1
  }
  writeManifest(manifest)

  // 3. Deterministic self-checks (no test framework needed): fail loudly on drift.
  const checks: [string, boolean][] = [
    [
      'unique work slugs',
      new Set(workEntries.map((entry) => entry.slug)).size === workEntries.length,
    ],
    ['25 work entries', workEntries.length === 25],
    [
      '29 OG images on disk',
      readdirSync(OG_DIR).filter((file) => file.endsWith('.png')).length === og.length,
    ],
    [
      '25 covers on disk',
      readdirSync(COVERS_DIR).filter((file) => file.endsWith('.png')).length === workEntries.length,
    ],
    [
      'portrait is a JPEG',
      (() => {
        const bytes = readFileSync(PORTRAIT_PATH)
        return bytes[0] === 0xff && bytes[1] === 0xd8 && statSync(PORTRAIT_PATH).size > 10_000
      })(),
    ],
  ]
  const failures = checks.filter(([, ok]) => !ok).map(([label]) => label)
  if (failures.length > 0) throw new Error(`generate-og self-check failed: ${failures.join('; ')}`)

  const seconds = ((Date.now() - started) / 1000).toFixed(1)
  console.log(
    `[generate-og] wrote ${og.length} OG plates (public/og), ${generatedSwappable} swappable assets regenerated` +
      `${preservedSwappable > 0 ? `, ${preservedSwappable} hand-placed assets preserved` : ''} in ${seconds}s`,
  )
}

await main()

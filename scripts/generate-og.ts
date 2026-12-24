// Build-time visual asset generator for the "Index" art direction.
//
// Renders every image from one shared plate system (Latte field, Instrument Serif display type,
// JetBrains Mono metadata, one Catppuccin Blue accent, hairline frame + corner ticks) using
// satori -> SVG -> @resvg/resvg-js -> PNG. Fonts are real Fontsource files from node_modules;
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

import { contactIntro, site, workIntro } from '../src/content/site.ts'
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

// Catppuccin Latte neutrals with Mocha base as the print-like ink, one Blue accent.
const C = {
  base: '#eff1f5',
  surface0: '#ccd0da',
  surface1: '#bcc0cc',
  subtext: '#5c5f77',
  ink: '#1e1e2e',
  accent: '#1e66f5',
} as const

const FONT = {
  serif: 'Instrument Serif',
  mono: 'JetBrains Mono',
  sans: 'Geist',
} as const

// Fontsource ships Instrument Serif as static .woff files and the two variable families as
// .woff2. Satori 0.67 decodes both WOFF and WOFF2 natively, so no conversion or network is needed.
const FONT_FILES = {
  serif: 'node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff',
  serifItalic:
    'node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff',
  mono: 'node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2',
  sans: 'node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2',
} as const

function loadFonts(): Font[] {
  const serif = readFileSync(path.join(ROOT, FONT_FILES.serif))
  const serifItalic = readFileSync(path.join(ROOT, FONT_FILES.serifItalic))
  const mono = readFileSync(path.join(ROOT, FONT_FILES.mono))
  const sans = readFileSync(path.join(ROOT, FONT_FILES.sans))
  return [
    { name: FONT.serif, data: serif, weight: 400, style: 'normal' },
    { name: FONT.serif, data: serifItalic, weight: 400, style: 'italic' },
    { name: FONT.mono, data: mono, weight: 400, style: 'normal' },
    { name: FONT.mono, data: mono, weight: 600, style: 'normal' },
    { name: FONT.sans, data: sans, weight: 400, style: 'normal' },
    { name: FONT.sans, data: sans, weight: 600, style: 'normal' },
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

/** Hairline frame inset from the plate edge plus four accent corner ticks. */
function frame(inset: number, tick: number, color: string = C.accent): El[] {
  const offset = inset - tick / 2
  const corners: StyleMap[] = [
    { top: offset, left: offset },
    { top: offset, right: offset },
    { bottom: offset, left: offset },
    { bottom: offset, right: offset },
  ]
  return [
    h('div', {
      position: 'absolute',
      top: inset,
      left: inset,
      right: inset,
      bottom: inset,
      border: `1px solid ${C.surface1}`,
    }),
    ...corners.map((corner) =>
      h('div', {
        position: 'absolute',
        width: tick,
        height: tick,
        backgroundColor: color,
        ...corner,
      }),
    ),
  ]
}

/** Wordmark: "Fathul" roman + "Fahmy" italic, set in Instrument Serif. */
function wordmark(size: number, color: string = C.ink): El {
  return h(
    'div',
    {
      display: 'flex',
      alignItems: 'baseline',
      fontFamily: FONT.serif,
      fontSize: size,
      lineHeight: 1,
      color,
    },
    h('span', {}, 'Fathul'),
    // Flex items trim trailing spaces, so the word space is an explicit margin.
    h('span', { fontStyle: 'italic', marginLeft: Math.round(size * 0.14) }, 'Fahmy'),
  )
}

/**
 * Shared accent geometric mark. One shape per primary-action kind (spec section 5.1 item 4):
 * website = circle, npm = stacked bars, marketplace = diamond, source = grid.
 * Drawn with plain boxes so the output does not depend on SVG filter/font support in resvg.
 */
function geometricMark(kind: ActionKind, size: number): El {
  const root = (children: El[]): El =>
    h('div', { position: 'relative', width: size, height: size, flexShrink: 0 }, ...children)

  switch (kind) {
    case 'website': {
      // Circle: accent disc with an offset ink dot and hairline orbit.
      return root([
        h('div', {
          position: 'absolute',
          top: size * 0.05,
          left: size * 0.05,
          width: size * 0.9,
          height: size * 0.9,
          borderRadius: '50%',
          border: `1px solid ${C.surface1}`,
        }),
        h('div', {
          position: 'absolute',
          top: size * 0.16,
          left: size * 0.16,
          width: size * 0.68,
          height: size * 0.68,
          borderRadius: '50%',
          backgroundColor: C.accent,
        }),
        h('div', {
          position: 'absolute',
          top: size * 0.17,
          left: size * 0.68,
          width: size * 0.14,
          height: size * 0.14,
          borderRadius: '50%',
          backgroundColor: C.ink,
        }),
      ])
    }
    case 'npm': {
      // Stacked bars: four descending catalogue bars.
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
            backgroundColor: index === widths.length - 1 ? C.ink : C.accent,
          }),
        ),
      )
    }
    case 'marketplace': {
      // Diamond: rotated square outline with a solid ink core.
      return root([
        h('div', {
          position: 'absolute',
          top: size * 0.24,
          left: size * 0.24,
          width: size * 0.52,
          height: size * 0.52,
          border: `${Math.max(2, size * 0.02)}px solid ${C.accent}`,
          transform: 'rotate(45deg)',
          boxSizing: 'border-box',
        }),
        h('div', {
          position: 'absolute',
          top: size * 0.43,
          left: size * 0.43,
          width: size * 0.14,
          height: size * 0.14,
          backgroundColor: C.ink,
          transform: 'rotate(45deg)',
        }),
      ])
    }
    case 'source': {
      // Grid: 4x4 index lattice; accent on one cell per row, ink on the anti-diagonal, hairlines elsewhere.
      const gap = size * 0.055
      const usable = size * 0.8
      const start = size * 0.1
      const cell = (usable - gap * 3) / 4
      const cells: El[] = []
      for (let row = 0; row < 4; row += 1) {
        for (let col = 0; col < 4; col += 1) {
          const index = row * 4 + col
          const isAccent = index % 5 === 0
          const isInk = row + col === 3
          const style: StyleMap = {
            position: 'absolute',
            top: start + row * (cell + gap),
            left: start + col * (cell + gap),
            width: cell,
            height: cell,
            boxSizing: 'border-box',
          }
          if (isAccent || isInk) style.backgroundColor = isAccent ? C.accent : C.ink
          else style.border = `2px solid ${C.surface1}`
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

function ogTitleSize(title: string): number {
  const length = title.length
  if (length <= 10) return 124
  if (length <= 16) return 108
  if (length <= 22) return 92
  if (length <= 30) return 78
  return 66
}

function coverTitleSize(title: string): number {
  const length = title.length
  if (length <= 8) return 124
  if (length <= 12) return 112
  if (length <= 18) return 98
  if (length <= 24) return 84
  return 72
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
  return h(
    'div',
    {
      position: 'relative',
      width: OG_WIDTH,
      height: OG_HEIGHT,
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: C.base,
      color: C.ink,
      fontFamily: FONT.sans,
      padding: '50px 64px 44px',
      boxSizing: 'border-box',
    },
    ...frame(22, 8),
    // Header: wordmark + running head
    h(
      'div',
      {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: 20,
        borderBottom: `1px solid ${C.surface1}`,
      },
      h(
        'div',
        { display: 'flex', alignItems: 'center', gap: 16 },
        h('div', { width: 12, height: 12, backgroundColor: C.accent }),
        wordmark(42),
      ),
      h(
        'div',
        {
          display: 'flex',
          fontFamily: FONT.mono,
          fontSize: 18,
          letterSpacing: 3,
          color: C.subtext,
        },
        'PORTFOLIO — INDEX',
      ),
    ),
    // Body: eyebrow + display title + subtitle on the left, accent mark on the right
    h(
      'div',
      {
        display: 'flex',
        flexGrow: 1,
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 40,
      },
      h(
        'div',
        { display: 'flex', flexDirection: 'column', maxWidth: 780 },
        h(
          'div',
          {
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            marginBottom: 20,
          },
          line(34, 4, C.accent),
          h(
            'div',
            {
              display: 'flex',
              fontFamily: FONT.mono,
              fontSize: 20,
              letterSpacing: 3,
              lineHeight: 1.2,
              color: C.accent,
            },
            spec.eyebrow.toUpperCase(),
          ),
        ),
        h(
          'div',
          {
            display: 'flex',
            fontFamily: FONT.serif,
            fontSize: ogTitleSize(spec.title),
            lineHeight: 0.98,
            color: C.ink,
          },
          spec.title,
        ),
        h(
          'div',
          {
            display: 'flex',
            fontFamily: FONT.sans,
            fontSize: 24,
            lineHeight: 1.4,
            color: C.subtext,
            marginTop: 22,
            maxWidth: 640,
          },
          spec.subtitle,
        ),
      ),
      geometricMark(spec.mark, 190),
    ),
    // Footer: wordmark line + path-only URL line
    h(
      'div',
      {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 18,
        borderTop: `1px solid ${C.surface1}`,
      },
      h(
        'div',
        {
          display: 'flex',
          fontFamily: FONT.mono,
          fontSize: 17,
          letterSpacing: 2.5,
          color: C.subtext,
        },
        `${site.name.toUpperCase()} — ${site.role.toUpperCase()}`,
      ),
      h(
        'div',
        {
          display: 'flex',
          fontFamily: FONT.mono,
          fontSize: 17,
          letterSpacing: 1.5,
          color: C.ink,
        },
        spec.url,
      ),
    ),
  )
}

function ogSpecs(): OgSpec[] {
  const staticPages: OgSpec[] = [
    {
      file: 'home.png',
      eyebrow: `${site.role} — ${site.location}`,
      title: site.name,
      subtitle: site.positioningLine,
      url: '/',
      mark: 'website',
    },
    {
      file: 'work.png',
      eyebrow: `Selected work — ${TOTAL_LABEL} entries`,
      title: 'Selected work',
      subtitle: workIntro,
      url: '/work',
      mark: 'source',
    },
    {
      file: 'about.png',
      eyebrow: 'Profile — About',
      title: 'About',
      subtitle: `${site.role} in ${site.location}, building and sharing practical tools across the stack.`,
      url: '/about',
      mark: 'marketplace',
    },
    {
      file: 'contact.png',
      eyebrow: 'Contact — Get in touch',
      title: 'Contact',
      subtitle: contactIntro,
      url: '/contact',
      mark: 'npm',
    },
  ]

  const workPages: OgSpec[] = workEntries.map((entry, index) => ({
    file: `work-${entry.slug}.png`,
    eyebrow: `${KIND_LABEL[entry.action.kind]} — ${formatWorkNumber(index + 1)} / ${TOTAL_LABEL}`,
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
  return h(
    'div',
    {
      position: 'relative',
      width: COVER_WIDTH,
      height: COVER_HEIGHT,
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: C.base,
      color: C.ink,
      fontFamily: FONT.sans,
      padding: '44px 60px 38px',
      boxSizing: 'border-box',
    },
    ...frame(24, 8),
    // Header: running head + catalogue number from workEntries order
    h(
      'div',
      {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: 18,
        borderBottom: `1px solid ${C.surface1}`,
      },
      h(
        'div',
        {
          display: 'flex',
          fontFamily: FONT.mono,
          fontSize: 19,
          letterSpacing: 3,
          color: C.subtext,
        },
        'SELECTED WORK — INDEX',
      ),
      h(
        'div',
        {
          display: 'flex',
          fontFamily: FONT.mono,
          fontSize: 22,
          letterSpacing: 2,
          color: C.subtext,
        },
        h('span', { color: C.ink }, position),
        ` / ${TOTAL_LABEL}`,
      ),
    ),
    // Body: kind + language, serif title, accent rule on the left; kind mark on the right
    h(
      'div',
      {
        display: 'flex',
        flexGrow: 1,
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 44,
      },
      h(
        'div',
        { display: 'flex', flexDirection: 'column', maxWidth: 752 },
        h(
          'div',
          { display: 'flex', alignItems: 'center', gap: 14, marginBottom: 22 },
          line(30, 4, C.accent),
          h(
            'div',
            {
              display: 'flex',
              fontFamily: FONT.mono,
              fontSize: 20,
              letterSpacing: 3,
              lineHeight: 1.2,
              color: C.accent,
            },
            meta.toUpperCase(),
          ),
        ),
        h(
          'div',
          {
            display: 'flex',
            fontFamily: FONT.serif,
            fontSize: coverTitleSize(entry.title),
            lineHeight: 0.98,
            color: C.ink,
          },
          entry.title,
        ),
        line(92, 8, C.accent, { marginTop: 30 }),
      ),
      geometricMark(entry.action.kind, 244),
    ),
    // Footer: identity + path-only URL line
    h(
      'div',
      {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 16,
        borderTop: `1px solid ${C.surface1}`,
      },
      h(
        'div',
        {
          display: 'flex',
          fontFamily: FONT.mono,
          fontSize: 15,
          letterSpacing: 2.5,
          color: C.subtext,
        },
        `${site.name.toUpperCase()} — PORTFOLIO`,
      ),
      h(
        'div',
        {
          display: 'flex',
          fontFamily: FONT.mono,
          fontSize: 15,
          letterSpacing: 1.5,
          color: C.subtext,
        },
        `/work/${entry.slug}`,
      ),
    ),
  )
}

// ---------------------------------------------------------------------------
// Portrait placeholder (800x1000, 4:5) — TODO(placeholder): replace with a real photo.
// The committed public/images/me.jpg is generated from this plate; a real photo placed at
// the same path is preserved by subsequent builds (see placeholder policy at top of file).
// ---------------------------------------------------------------------------

function buildPortraitPlate(): El {
  const ring = 452
  return h(
    'div',
    {
      position: 'relative',
      width: PORTRAIT_WIDTH,
      height: PORTRAIT_HEIGHT,
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: C.base,
      color: C.ink,
      fontFamily: FONT.sans,
      padding: '50px 56px 44px',
      boxSizing: 'border-box',
    },
    ...frame(24, 8),
    // Header
    h(
      'div',
      {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      },
      h(
        'div',
        {
          display: 'flex',
          fontFamily: FONT.mono,
          fontSize: 17,
          letterSpacing: 3,
          color: C.subtext,
        },
        'PORTRAIT — INDEX',
      ),
      h(
        'div',
        {
          display: 'flex',
          fontFamily: FONT.mono,
          fontSize: 17,
          letterSpacing: 3,
          color: C.subtext,
        },
        'FF / 01',
      ),
    ),
    // Center: orbit ring + FF monogram + name/role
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
      h('div', {
        position: 'absolute',
        top: 176,
        left: 119,
        width: ring,
        height: ring,
        borderRadius: '50%',
        border: `2px solid ${C.accent}`,
      }),
      h('div', {
        position: 'absolute',
        top: 142,
        right: 152,
        width: 44,
        height: 44,
        borderRadius: '50%',
        backgroundColor: C.accent,
      }),
      h('div', {
        position: 'absolute',
        top: 152,
        left: 148,
        width: 14,
        height: 14,
        borderRadius: '50%',
        backgroundColor: C.ink,
      }),
      h(
        'div',
        {
          display: 'flex',
          alignItems: 'baseline',
          fontFamily: FONT.serif,
          fontSize: 330,
          lineHeight: 0.82,
          color: C.ink,
        },
        'F',
        h('span', { fontStyle: 'italic', color: C.accent }, 'F'),
      ),
      h(
        'div',
        {
          display: 'flex',
          fontFamily: FONT.mono,
          fontSize: 26,
          letterSpacing: 6,
          color: C.ink,
          marginTop: 26,
        },
        site.name.toUpperCase(),
      ),
      line(64, 4, C.accent, { marginTop: 20, marginBottom: 18 }),
      h(
        'div',
        {
          display: 'flex',
          fontFamily: FONT.mono,
          fontSize: 16,
          letterSpacing: 3,
          color: C.subtext,
          backgroundColor: C.base,
          paddingLeft: 14,
          paddingRight: 14,
        },
        `${site.role} — ${site.location}`.toUpperCase(),
      ),
    ),
    // Footer: explicit placeholder label
    h(
      'div',
      {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 16,
        borderTop: `1px solid ${C.surface1}`,
      },
      h(
        'div',
        {
          display: 'flex',
          fontFamily: FONT.mono,
          fontSize: 14,
          letterSpacing: 2.5,
          color: C.accent,
        },
        'PORTRAIT PLACEHOLDER',
      ),
      h(
        'div',
        {
          display: 'flex',
          fontFamily: FONT.mono,
          fontSize: 14,
          letterSpacing: 1.5,
          color: C.subtext,
        },
        'REPLACE /images/me.jpg',
      ),
    ),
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

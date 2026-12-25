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
import { siGithub, siGooglesheets, siLinux } from 'simple-icons'

import { site, staticOgCopy } from '../src/content/site.ts'
import { type ActionKind, type Work, workEntries } from '../src/content/work.ts'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const PUBLIC_DIR = path.join(ROOT, 'public')
const OG_DIR = path.join(PUBLIC_DIR, 'og')
const COVERS_DIR = path.join(PUBLIC_DIR, 'images', 'work')
const LINKEDIN_DIR = path.join(PUBLIC_DIR, 'linkedin')
const PORTRAIT_PATH = path.join(PUBLIC_DIR, 'images', 'me.jpg')
const MANIFEST_PATH = path.join(ROOT, 'node_modules', '.cache', 'portfolio-og', 'manifest.json')

const OG_WIDTH = 1200
const OG_HEIGHT = 630
const COVER_WIDTH = 1200
const COVER_HEIGHT = 800
const LINKEDIN_BANNER_WIDTH = 1584
const LINKEDIN_BANNER_HEIGHT = 396
const LINKEDIN_COVER_WIDTH = 1200
const LINKEDIN_COVER_HEIGHT = 630
const PORTRAIT_WIDTH = 800
const PORTRAIT_HEIGHT = 1000

const C = {
  bg: '#ffffff',
  surface: '#f7f7f7',
  soft: '#eef5ff',
  border: '#dddddd',
  accentBorder: '#cfe0ff',
  muted: '#6a6a6a',
  ink: '#222222',
  accent: '#1473e6',
  inverse: '#ffffff',
} as const

const FONT = {
  sans: 'Figtree',
} as const

const FIGTREE_FILE =
  'node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2'

function loadFonts(): Font[] {
  const data = readFileSync(path.join(ROOT, FIGTREE_FILE))
  return [
    { name: FONT.sans, data, weight: 400, style: 'normal' },
    { name: FONT.sans, data, weight: 500, style: 'normal' },
    { name: FONT.sans, data, weight: 600, style: 'normal' },
    { name: FONT.sans, data, weight: 700, style: 'normal' },
    { name: FONT.sans, data, weight: 800, style: 'normal' },
  ]
}

type StyleMap = Record<string, string | number | undefined>

interface El {
  type: string
  props: {
    style: StyleMap
    children?: unknown
    [key: string]: unknown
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

function image(src: string, size: number): El {
  return {
    type: 'img',
    props: {
      src,
      width: size,
      height: size,
      style: { width: size, height: size, objectFit: 'contain' },
    },
  }
}

function line(width: number | string, height: number, color: string, style: StyleMap = {}): El {
  return h('div', { width, height, backgroundColor: color, ...style })
}

function wordmark(size: number, color: string = C.ink): El {
  return h(
    'div',
    {
      display: 'flex',
      alignItems: 'baseline',
      fontFamily: FONT.sans,
      fontWeight: 800,
      fontSize: size,
      letterSpacing: -0.035 * size,
      lineHeight: 1,
      color,
    },
    site.name,
  )
}

const ICON_STROKE = `fill="none" stroke="${C.accent}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"`
const ICON_SVG: Record<ActionKind, string> = {
  website: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${ICON_STROKE}><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14.5 14.5 0 0 1 0 18"/><path d="M12 3a14.5 14.5 0 0 0 0 18"/></svg>`,

  npm: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${ICON_STROKE}><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/><path d="m7.5 4.27 9 5.15"/></svg>`,

  marketplace: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${ICON_STROKE}><rect x="3" y="3" width="18" height="18" rx="4"/><path d="m10 9-3 3 3 3"/><path d="m14 9 3 3-3 3"/></svg>`,

  source: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${C.accent}"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>`,
}

const LUCIDE_DIR = path.join(ROOT, 'node_modules', 'lucide-static', 'icons')

function lucideIconSvg(name: string, color: string, strokeWidth = '1.5'): string {
  const raw = readFileSync(path.join(LUCIDE_DIR, `${name}.svg`), 'utf8')
  return raw
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace('stroke="currentColor"', `stroke="${color}"`)
    .replace('stroke-width="2"', `stroke-width="${strokeWidth}"`)
}

function lucideIcon(name: string): string {
  return lucideIconSvg(name, C.accent)
}

function filledIconSvg(pathData: string, color: string, inset = true): string {
  const inner = `<path d="${pathData}"/>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}">${inset ? `<g transform="translate(1.5 1.5) scale(0.875)">${inner}</g>` : inner}</svg>`
}

function filledIcon(pathData: string): string {
  return filledIconSvg(pathData, C.accent)
}

const CUSTOM_ICON_ATTRS = `xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${C.accent}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"`

const CUSTOM_ICONS = {
  kintone: `<svg ${CUSTOM_ICON_ATTRS}><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M8.5 7.5v9"/><path d="m15.5 7.5-5 4.5 5 4.5"/></svg>`,
  splitKeyboard: `<svg ${CUSTOM_ICON_ATTRS}><rect x="1.5" y="7.5" width="9" height="9" rx="2.5"/><rect x="13.5" y="7.5" width="9" height="9" rx="2.5"/><path d="M4 10.5h1M7 10.5h1M4 13.5h1M7 13.5h1"/><path d="M16 10.5h1M19 10.5h1M16 13.5h1M19 13.5h1"/></svg>`,
  windows: filledIcon(
    'M0,0H11.377V11.372H0ZM12.623,0H24V11.372H12.623ZM0,12.623H11.377V24H0Zm12.623,0H24V24H12.623',
  ),
  jackInTheBox: `<svg ${CUSTOM_ICON_ATTRS}><rect x="4" y="14" width="16" height="6.5" rx="1.5"/><path d="M4 14 2.5 10.5l5-1.5L9 14"/><path d="M20 14l1.5-3.5-5-1.5L15 14"/><path d="M12 14v-3.5"/><circle cx="12" cy="7.5" r="3"/><path d="M9.5 5.5 12 3l2.5 2.5"/><circle cx="10.9" cy="7.4" r="0.45" fill="${C.accent}" stroke="none"/><circle cx="13.1" cy="7.4" r="0.45" fill="${C.accent}" stroke="none"/><path d="M10.8 9c.7.6 1.7.6 2.4 0"/><path d="m12 16.2.55 1.25 1.25.55-1.25.55L12 19.8l-.55-1.25-1.25-.55 1.25-.55z"/></svg>`,
  poseKeypoints: `<svg ${CUSTOM_ICON_ATTRS}><circle cx="12" cy="4.2" r="2"/><path d="M12 6.2v4.3"/><path d="M12 7.5 6.8 9.5 4 14.5"/><path d="M12 7.5l5.2 2L20 14.5"/><path d="M12 10.5 8.5 15 7 20"/><path d="M12 10.5 15.5 15 17 20"/><circle cx="4" cy="14.5" r="1" fill="${C.accent}" stroke="none"/><circle cx="20" cy="14.5" r="1" fill="${C.accent}" stroke="none"/><circle cx="7" cy="20" r="1" fill="${C.accent}" stroke="none"/><circle cx="17" cy="20" r="1" fill="${C.accent}" stroke="none"/><circle cx="12" cy="10.5" r="1.1" fill="${C.accent}" stroke="none"/></svg>`,
} as const

const PROJECT_ICON_SOURCES: Record<string, () => string> = {
  'aio-usb-drive': () => lucideIcon('usb'),
  lunarkeymap: () => lucideIcon('moon'),
  kintool: () => CUSTOM_ICONS.kintone,
  'min-keyboard-tester': () => lucideIcon('keyboard'),
  'corne-keyboard': () => CUSTOM_ICONS.splitKeyboard,
  'dotfiles-wsl': () => CUSTOM_ICONS.windows,
  'dotfiles-linux': () => filledIcon(siLinux.path),
  'js-mini-projects': () => CUSTOM_ICONS.jackInTheBox,
  'roadmapsh-fullstack': () => lucideIcon('notebook'),
  'university-courses': () => lucideIcon('graduation-cap'),
  'github-template': () => filledIcon(siGithub.path),
  'pose-detection': () => CUSTOM_ICONS.poseKeypoints,
  yaml: () => lucideIcon('cat'),
  urusmasjid: () => lucideIcon('mosque'),
  'the-breathing-app': () => lucideIcon('wind'),
  'the-barter-app': () => lucideIcon('arrow-left-right'),
  'the-barter-app-backend': () => lucideIcon('arrow-left-right'),
  minbar: () => lucideIcon('panel-top'),
  'medical-imaging-agent': () => lucideIcon('bot-plus'),
  'google-doc-sheet-bypass': () => filledIcon(siGooglesheets.path),
  'face-recognition': () => lucideIcon('scan-face'),
  'event-management-system': () => lucideIcon('users'),
  'debt-collector': () => lucideIcon('banknote'),
  css: () => lucideIcon('cat'),
  'corporate-website-cms': () => lucideIcon('building-2'),
}

const iconPngCache = new Map<string, string>()

function iconPngDataUrl(key: string, svg: string): string {
  const cached = iconPngCache.get(key)
  if (cached) return cached
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 512 } }).render().asPng()
  const dataUrl = `data:image/png;base64,${Buffer.from(png).toString('base64')}`
  iconPngCache.set(key, dataUrl)
  return dataUrl
}

function iconTile(svg: string, size: number, key: string, iconRatio = 0.52): El {
  const iconSize = Math.round(size * iconRatio)
  return h(
    'div',
    {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: size,
      height: size,
      flexShrink: 0,
      borderRadius: Math.round(size * 0.28),
      backgroundColor: C.soft,
      border: `1px solid ${C.accentBorder}`,
    },
    image(iconPngDataUrl(key, svg), iconSize),
  )
}

function actionIcon(kind: ActionKind, size: number): El {
  return iconTile(ICON_SVG[kind], size, `kind:${kind}`)
}

function projectIcon(slug: string, size: number): El {
  const source = PROJECT_ICON_SOURCES[slug]
  if (!source) throw new Error(`Missing project cover icon for ${slug}`)
  return iconTile(source(), size, `project:${slug}`, 0.58)
}

interface TitleTier {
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

function titleSize(title: string, tiers: readonly TitleTier[]): number {
  const length = title.length
  const tier = tiers.find((item) => item.maxLength === undefined || length <= item.maxLength)
  if (!tier) throw new Error('Title tiers must include a fallback entry without maxLength')
  return tier.size
}

const KIND_LABEL: Record<ActionKind, string> = {
  website: 'Website',
  npm: 'npm package',
  marketplace: 'VS Code extension',
  source: 'Source',
}

const TOTAL_LABEL = String(workEntries.length)

interface PlateScaffoldOptions {
  width: number
  height: number
  padding: string
  background?: string
  backgroundImage?: string
}

function plateScaffold(
  { width, height, padding, background = C.bg, backgroundImage }: PlateScaffoldOptions,
  ...children: El[]
): El {
  const style: StyleMap = {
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
  }
  if (backgroundImage !== undefined) style.backgroundImage = backgroundImage
  return h('div', style, ...children)
}

interface LabelTextOptions {
  fontSize: number
  letterSpacing?: number
  color?: string
  weight?: number
  lineHeight?: number
}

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
    h('div', { width: 10, height: 10, borderRadius: '50%', backgroundColor: C.accent }),
    labelText(label, { fontSize: 18, weight: 600, letterSpacing: 1.4, color: C.muted }),
  )
}

interface OgSpec {
  file: string
  eyebrow: string
  title: string
  subtitle: string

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
            fontWeight: 800,
            fontSize: titleSize(spec.title, OG_TITLE_TIERS),
            letterSpacing: -0.035 * titleSize(spec.title, OG_TITLE_TIERS),
            lineHeight: 1.06,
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
      actionIcon(spec.mark, 176),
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
      eyebrow: `${TOTAL_LABEL} entries`,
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

  const workPages: OgSpec[] = workEntries.map((entry) => ({
    file: `work-${entry.slug}.png`,
    eyebrow: KIND_LABEL[entry.action.kind],
    title: entry.title,
    subtitle: entry.tagline,
    url: `/work/${entry.slug}`,
    mark: entry.action.kind,
  }))

  return [...staticPages, ...workPages]
}

function buildCoverPlate(entry: Work): El {
  return h(
    'div',
    {
      position: 'relative',
      width: COVER_WIDTH,
      height: COVER_HEIGHT,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: C.surface,
    },
    projectIcon(entry.slug, 360),
  )
}

function buildLinkedInBanner(): El {
  const contentWidth = LINKEDIN_BANNER_WIDTH - 560 - 84
  const detailRow = (iconKey: string, iconSvg: string, label: string, marginTop: number): El =>
    h(
      'div',
      {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        width: contentWidth,
        gap: 10,
        marginTop,
        fontFamily: FONT.sans,
        fontWeight: 500,
        fontSize: 24,
        lineHeight: 1,
        color: C.ink,
      },
      image(iconPngDataUrl(iconKey, iconSvg), 23),
      label,
    )

  return h(
    'div',
    {
      position: 'relative',
      width: LINKEDIN_BANNER_WIDTH,
      height: LINKEDIN_BANNER_HEIGHT,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      backgroundColor: C.surface,
      padding: '40px 84px 40px 560px',
    },
    h(
      'div',
      {
        display: 'flex',
        justifyContent: 'flex-end',
        width: contentWidth,
        fontFamily: FONT.sans,
        fontWeight: 700,
        fontSize: 100,
        letterSpacing: -0.04 * 100,
        lineHeight: 1.02,
        color: C.ink,
      },
      site.name,
    ),
    detailRow('li:mail-blue', lucideIconSvg('mail', C.accent, '1.8'), site.email, 20),
    detailRow('li:globe-blue', lucideIconSvg('globe', C.accent, '1.8'), 'fathulfahmy.com', 8),
    detailRow('li:github-blue', filledIconSvg(siGithub.path, C.accent), '@fathulfahmy', 8),
  )
}

function buildLinkedInCover(iconSvg: string, key: string): El {
  return h(
    'div',
    {
      position: 'relative',
      width: LINKEDIN_COVER_WIDTH,
      height: LINKEDIN_COVER_HEIGHT,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: C.surface,
    },
    iconTile(iconSvg, 300, key, 0.58),
  )
}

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
      line(56, 4, C.accent, { marginTop: 18, marginBottom: 20, borderRadius: 2 }),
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
    return {}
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

  const og = ogSpecs()
  const expectedOgFiles = new Set(og.map((spec) => spec.file))
  for (const file of readdirSync(OG_DIR)) {
    if (file.endsWith('.png') && !expectedOgFiles.has(file)) unlinkSync(path.join(OG_DIR, file))
  }
  for (const spec of og) {
    const png = await toPng(buildOgPlate(spec), OG_WIDTH, OG_HEIGHT, fonts)
    writeFileSync(path.join(OG_DIR, spec.file), png)
  }

  mkdirSync(LINKEDIN_DIR, { recursive: true })
  const linkedInAssets: [string, El, number, number][] = [
    ['banner.png', buildLinkedInBanner(), LINKEDIN_BANNER_WIDTH, LINKEDIN_BANNER_HEIGHT],
    [
      'website-cover.png',
      buildLinkedInCover(ICON_SVG.website, 'li:cover:website'),
      LINKEDIN_COVER_WIDTH,
      LINKEDIN_COVER_HEIGHT,
    ],
    [
      'github-cover.png',
      buildLinkedInCover(filledIcon(siGithub.path), 'li:cover:github'),
      LINKEDIN_COVER_WIDTH,
      LINKEDIN_COVER_HEIGHT,
    ],
  ]
  for (const [file, node, width, height] of linkedInAssets) {
    writeFileSync(path.join(LINKEDIN_DIR, file), await toPng(node, width, height, fonts))
  }

  const swappable: SwappableAsset[] = [
    ...workEntries.map((entry) => ({
      filePath: path.join(COVERS_DIR, `${entry.slug}.png`),
      render: () => toPng(buildCoverPlate(entry), COVER_WIDTH, COVER_HEIGHT, fonts),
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
    `[generate-og] wrote ${og.length} OG plates (public/og), ${linkedInAssets.length} LinkedIn assets (public/linkedin), ${generatedSwappable} swappable assets regenerated` +
      `${preservedSwappable > 0 ? `, ${preservedSwappable} hand-placed assets preserved` : ''} in ${seconds}s`,
  )
}

await main()

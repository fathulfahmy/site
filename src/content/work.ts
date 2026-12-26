import { formatNumber } from '../lib/format-index.ts'

export type ActionKind = 'website' | 'npm' | 'marketplace' | 'source'

export type WorkCategory =
  | 'website'
  | 'web-app'
  | 'library'
  | 'extension'
  | 'mobile'
  | 'config'
  | 'api'
  | 'template'
  | 'script'

export const WORK_CATEGORY_LABELS: Record<WorkCategory, string> = {
  website: 'Website',
  'web-app': 'Web app',
  library: 'Library',
  extension: 'Extension',
  mobile: 'Mobile app',
  config: 'Config',
  api: 'API',
  template: 'Template',
  script: 'Script',
}

export interface Work {
  slug: string
  title: string

  tagline: string

  startDate: string

  endDate?: string

  summary: string

  kind: ActionKind

  category: WorkCategory

  language?: string

  topics: string[]

  featured: boolean
  action: { label: string; href: string; kind: ActionKind }

  sourceUrl?: string
  cover: string
  gallery?: { src: string; alt: string }[]
}

export const FALLBACK_ACTION_LABELS: Record<ActionKind, string> = {
  website: 'Visit website',
  npm: 'Install from npm',
  marketplace: 'Install VS Code extension',
  source: 'View source on GitHub',
}

export function resolveActionLabel(action: Pick<Work['action'], 'kind' | 'label'>): string {
  const label = action.label.trim()
  return label.length > 0 ? label : FALLBACK_ACTION_LABELS[action.kind]
}

const GITHUB = 'https://github.com/fathulfahmy'

function repoSource(slug: string): string {
  return `${GITHUB}/${slug}`
}

const workProjects: Work[] = [
  {
    slug: 'aio-usb-drive',
    startDate: '2025-10-06',
    title: 'AIO USB Drive',
    tagline: 'Build one multiboot USB for rescue, repair and installs.',
    summary:
      'A curated collection of diagnostic, rescue and installer tools for building an all-in-one multiboot USB drive with Ventoy.',
    kind: 'website',
    category: 'website',
    topics: ['bootable-usb', 'debian', 'multiboot', 'rescue-tools', 'ventoy'],
    featured: true,
    action: {
      label: 'Build your rescue USB',
      href: 'https://fathulfahmy.github.io/aio-usb-drive/',
      kind: 'website',
    },
    sourceUrl: repoSource('aio-usb-drive'),
    cover: '/images/work/aio-usb-drive.png',
  },
  {
    slug: 'lunarkeymap',
    startDate: '2023-07-08',
    title: 'Lunar Keymap',
    tagline: 'LunarVim-inspired keybindings for VS Code.',
    summary:
      'A VS Code extension that brings a LunarVim-inspired, keyboard-driven workflow with Vim and Which Key keybindings.',
    kind: 'marketplace',
    category: 'extension',
    topics: ['keybindings', 'keymap', 'lunarvim', 'vim', 'vscode-extension'],
    featured: true,
    action: {
      label: 'Install VS Code extension',
      href: 'https://marketplace.visualstudio.com/items?itemName=fathulfahmy.lunarkeymap',
      kind: 'marketplace',
    },
    sourceUrl: repoSource('lunarkeymap'),
    cover: '/images/work/lunarkeymap.png',
  },
  {
    slug: 'kintool',
    startDate: '2025-08-29',
    title: 'Kintool',
    tagline: 'One toolkit for Kintone JavaScript customization.',
    summary:
      'A toolkit for Kintone JavaScript customization that bundles a unified API, UI components and REST API client helpers into one library.',
    kind: 'npm',
    category: 'library',
    language: 'JavaScript',
    topics: ['javascript', 'kintone', 'library', 'rest-api', 'rollup'],
    featured: true,
    action: {
      label: 'Install from npm',
      href: 'https://www.npmjs.com/package/kintool',
      kind: 'npm',
    },
    sourceUrl: repoSource('kintool'),
    cover: '/images/work/kintool.png',
  },
  {
    slug: 'min-keyboard-tester',
    startDate: '2023-07-18',
    endDate: '2023-07-18',
    title: 'Min Keyboard Tester',
    tagline: 'Press a key, see it light up on screen.',
    summary:
      'A minimal web app for testing keyboard keys, with sound, timeout highlighting, dark mode and a full on-screen keyboard.',
    kind: 'website',
    category: 'web-app',
    language: 'HTML',
    topics: ['css', 'html', 'javascript', 'jquery', 'keyboard', 'testing-tools'],
    featured: false,
    action: {
      label: 'Test your keyboard',
      href: 'https://fathulfahmy.github.io/min-keyboard-tester/',
      kind: 'website',
    },
    sourceUrl: repoSource('min-keyboard-tester'),
    cover: '/images/work/min-keyboard-tester.png',
  },
  {
    slug: 'corne-keyboard',
    startDate: '2023-07-21',
    endDate: '2023-07-21',
    title: 'Corne Keyboard',
    tagline: 'QMK and Vial firmware for the Corne split keyboard.',
    summary:
      'Compiled QMK and Vial firmware plus keymap files for the Corne (CRKBD) rev1 split keyboard.',
    kind: 'website',
    category: 'config',
    topics: ['corne', 'crkbd', 'qmk', 'vial', 'split-keyboard'],
    featured: false,
    action: {
      label: 'Flash your Corne keyboard',
      href: 'https://fathulfahmy.github.io/corne-keyboard/',
      kind: 'website',
    },
    sourceUrl: repoSource('corne-keyboard'),
    cover: '/images/work/corne-keyboard.png',
  },
  {
    slug: 'dotfiles-wsl',
    startDate: '2023-06-09',
    endDate: '2023-06-09',
    title: 'Dotfiles WSL',
    tagline: 'A keyboard-driven Windows and WSL desktop setup.',
    summary:
      'Personal Windows Subsystem for Linux dotfiles covering GlazeWM, Neovim, Vim, VS Code, Windows Terminal and Zsh.',
    kind: 'website',
    category: 'config',
    language: 'Vim Script',
    topics: ['dotfiles', 'glazewm', 'neovim', 'windows-terminal', 'wsl', 'zsh'],
    featured: false,
    action: {
      label: 'Set up your WSL terminal',
      href: 'https://fathulfahmy.github.io/dotfiles-wsl/',
      kind: 'website',
    },
    sourceUrl: repoSource('dotfiles-wsl'),
    cover: '/images/work/dotfiles-wsl.png',
  },
  {
    slug: 'dotfiles-linux',
    startDate: '2023-06-20',
    endDate: '2023-06-20',
    title: 'Dotfiles Linux',
    tagline: 'An X11 desktop built around i3, XFCE and Neovim.',
    summary:
      'Personal Linux dotfiles for an X11 desktop built around i3, XFCE, Neovim, Rofi, Alacritty, Dunst, Picom and Zsh.',
    kind: 'website',
    category: 'config',
    language: 'Lua',
    topics: ['alacritty', 'catppuccin', 'dotfiles', 'i3wm', 'neovim', 'zsh'],
    featured: false,
    action: {
      label: 'Browse the Linux dotfiles',
      href: 'https://fathulfahmy.github.io/dotfiles-linux/',
      kind: 'website',
    },
    sourceUrl: repoSource('dotfiles-linux'),
    cover: '/images/work/dotfiles-linux.png',
  },
  {
    slug: 'js-mini-projects',
    startDate: '2023-10-10',
    endDate: '2023-10-10',
    title: 'JS Mini Projects',
    tagline: 'Nine small vanilla JavaScript UI components.',
    summary:
      'A collection of small vanilla JavaScript UI components styled with Tailwind CSS, from carousels and sidebars to a counter and video backdrop.',
    kind: 'website',
    category: 'library',
    language: 'CSS',
    topics: ['css', 'html', 'javascript', 'tailwindcss', 'ui-components'],
    featured: false,
    action: {
      label: 'Browse the mini projects',
      href: 'https://fathulfahmy.github.io/js-mini-projects/',
      kind: 'website',
    },
    sourceUrl: repoSource('js-mini-projects'),
    cover: '/images/work/js-mini-projects.png',
  },
  {
    slug: 'roadmapsh-fullstack',
    startDate: '2025-05-19',
    endDate: '2025-05-19',
    title: 'Roadmap.sh Full Stack',
    tagline: 'Notes and exercises from the roadmap.sh full stack path.',
    summary:
      'Learning notes and code exercises following the roadmap.sh full stack developer path, from static sites and Node.js to PostgreSQL, AWS and Linux.',
    kind: 'website',
    category: 'website',
    language: 'JavaScript',
    topics: ['aws', 'express', 'fullstack', 'javascript', 'nodejs', 'postgresql', 'roadmapsh'],
    featured: false,
    action: {
      label: 'Follow the full-stack path',
      href: 'https://fathulfahmy.github.io/roadmapsh-fullstack/',
      kind: 'website',
    },
    sourceUrl: repoSource('roadmapsh-fullstack'),
    cover: '/images/work/roadmapsh-fullstack.png',
  },
  {
    slug: 'university-courses',
    startDate: '2023-02-10',
    endDate: '2023-02-10',
    title: 'University Courses',
    tagline: 'Lab exercises, assignments and cheatsheets from CS courses.',
    summary:
      'A collection of lab exercises, assignments and cheatsheets from university computer science courses covering assembly, data structures, OOP, C++, Java and web programming.',
    kind: 'website',
    category: 'website',
    language: 'C++',
    topics: ['assembly', 'computer-science', 'cpp', 'data-structures', 'java', 'web-programming'],
    featured: false,
    action: {
      label: 'Browse the coursework',
      href: 'https://fathulfahmy.github.io/university-courses/',
      kind: 'website',
    },
    sourceUrl: repoSource('university-courses'),
    cover: '/images/work/university-courses.png',
  },
  {
    slug: 'github-template',
    startDate: '2026-01-05',
    endDate: '2026-01-05',
    title: 'GitHub Template',
    tagline: 'A ready-made repository template with community health files.',
    summary:
      'A GitHub repository template with issue and pull request templates, contributing guide, security policy, code of conduct and EditorConfig.',
    kind: 'source',
    category: 'template',
    topics: [
      'code-of-conduct',
      'contributing-guide',
      'editorconfig',
      'issue-templates',
      'pull-request-template',
      'security-policy',
      'template',
    ],
    featured: false,
    action: {
      label: 'Use this template on GitHub',
      href: 'https://github.com/fathulfahmy/github-template',
      kind: 'source',
    },
    sourceUrl: repoSource('github-template'),
    cover: '/images/work/github-template.png',
  },
  {
    slug: 'pose-detection',
    startDate: '2025-12-29',
    endDate: '2025-12-29',
    title: 'Pose Detection',
    tagline: 'Real-time pose landmarks from a webcam.',
    summary:
      'Real-time pose detection and landmark tracking on webcam video using MediaPipe and OpenCV.',
    kind: 'source',
    category: 'script',
    language: 'Python',
    topics: ['computer-vision', 'mediapipe', 'opencv', 'pose-estimation', 'python', 'webcam'],
    featured: false,
    action: {
      label: 'View source on GitHub',
      href: 'https://github.com/fathulfahmy/pose-detection',
      kind: 'source',
    },
    sourceUrl: repoSource('pose-detection'),
    cover: '/images/work/pose-detection.png',
  },
  {
    slug: 'yaml',
    startDate: '2025-08-03',
    endDate: '2025-08-03',
    title: 'YAML',
    tagline: 'Catppuccin colors as reusable YAML anchors.',
    summary:
      'The Catppuccin color palette exposed as YAML anchors, with a Whiskers template for regenerating the themed YAML.',
    kind: 'source',
    category: 'config',
    language: 'Just',
    topics: ['catppuccin', 'color-palette', 'theming', 'whiskers', 'yaml'],
    featured: false,
    action: {
      label: 'View source on GitHub',
      href: 'https://github.com/fathulfahmy/yaml',
      kind: 'source',
    },
    sourceUrl: repoSource('yaml'),
    cover: '/images/work/yaml.png',
  },
  {
    slug: 'urusmasjid',
    startDate: '2026-03-20',
    endDate: '2026-03-20',
    title: 'Urus Masjid',
    tagline: 'Mosque management for donations, spending and supplies.',
    summary:
      'A mosque management system built with Laravel, Filament and Livewire for tracking donations, spending, supplies, appliances and galleries.',
    kind: 'source',
    category: 'web-app',
    language: 'PHP',
    topics: ['cms', 'donations', 'filament', 'inventory', 'laravel', 'livewire', 'php'],
    featured: false,
    action: {
      label: 'View source on GitHub',
      href: 'https://github.com/fathulfahmy/urusmasjid',
      kind: 'source',
    },
    sourceUrl: repoSource('urusmasjid'),
    cover: '/images/work/urusmasjid.png',
  },
  {
    slug: 'the-breathing-app',
    startDate: '2024-06-26',
    endDate: '2024-06-26',
    title: 'The Breathing App',
    tagline: 'Guided breathing exercises with progress records.',
    summary:
      'A cross-platform .NET MAUI app that guides users through breathing exercises and tracks their progress.',
    kind: 'source',
    category: 'mobile',
    language: 'C#',
    topics: ['android', 'breathing-exercises', 'csharp', 'dotnet-maui', 'firebase', 'ios'],
    featured: false,
    action: {
      label: 'View source on GitHub',
      href: 'https://github.com/fathulfahmy/the-breathing-app',
      kind: 'source',
    },
    sourceUrl: repoSource('the-breathing-app'),
    cover: '/images/work/the-breathing-app.png',
  },
  {
    slug: 'the-barter-app',
    startDate: '2024-10',
    endDate: '2025-02',
    title: 'The Barter App',
    tagline: 'A mobile marketplace for swapping services.',
    summary:
      'An Expo React Native app for exchanging services through barter, with chat, payments, reviews and transaction tracking.',
    kind: 'source',
    category: 'mobile',
    language: 'TypeScript',
    topics: ['barter', 'expo', 'marketplace', 'react-native', 'stripe', 'stream-chat'],
    featured: false,
    action: {
      label: 'View source on GitHub',
      href: 'https://github.com/fathulfahmy/the-barter-app',
      kind: 'source',
    },
    sourceUrl: repoSource('the-barter-app'),
    cover: '/images/work/the-barter-app.png',
  },
  {
    slug: 'the-barter-app-backend',
    startDate: '2024-10-17',
    endDate: '2024-10-17',
    title: 'The Barter App Backend',
    tagline: 'Laravel REST API and admin panel for The Barter App.',
    summary:
      'A Laravel REST API and Filament admin panel that powers The Barter App, with Sanctum auth, Stripe payments and Stream Chat.',
    kind: 'source',
    category: 'api',
    language: 'PHP',
    topics: ['barter', 'filament', 'laravel', 'php', 'rest-api', 'sanctum', 'stripe'],
    featured: false,
    action: {
      label: 'View source on GitHub',
      href: 'https://github.com/fathulfahmy/the-barter-app-backend',
      kind: 'source',
    },
    sourceUrl: repoSource('the-barter-app-backend'),
    cover: '/images/work/the-barter-app-backend.png',
  },
  {
    slug: 'minbar',
    startDate: '2026-02-21',
    endDate: '2026-02-21',
    title: 'Minbar',
    tagline: 'A compact top bar widget pack for GlazeWM and Zebar.',
    summary: 'A minimal Zebar widget pack for GlazeWM that adds a clean, compact top bar.',
    kind: 'source',
    category: 'config',
    language: 'HTML',
    topics: ['glazewm', 'status-bar', 'topbar', 'widget', 'windows', 'zebar'],
    featured: false,
    action: {
      label: 'View source on GitHub',
      href: 'https://github.com/fathulfahmy/minbar',
      kind: 'source',
    },
    sourceUrl: repoSource('minbar'),
    cover: '/images/work/minbar.png',
  },
  {
    slug: 'medical-imaging-agent',
    startDate: '2025-12-06',
    endDate: '2025-12-06',
    title: 'Medical Imaging Agent',
    tagline: 'Local LLM analysis of medical images into structured findings.',
    summary:
      'A FastAPI service that uses a local Ollama model through LangChain to analyze medical images into structured radiology findings.',
    kind: 'source',
    category: 'api',
    language: 'Python',
    topics: ['ai-agent', 'fastapi', 'langchain', 'llm', 'medical-imaging', 'ollama', 'python'],
    featured: false,
    action: {
      label: 'View source on GitHub',
      href: 'https://github.com/fathulfahmy/medical-imaging-agent',
      kind: 'source',
    },
    sourceUrl: repoSource('medical-imaging-agent'),
    cover: '/images/work/medical-imaging-agent.png',
  },
  {
    slug: 'google-doc-sheet-bypass',
    startDate: '2025-12-10',
    endDate: '2025-12-10',
    title: 'Google Doc Sheet Bypass',
    tagline: 'Download public Google Docs and Sheets as files.',
    summary:
      'A FastAPI web app that downloads public Google Docs and Sheets as Word and CSV files in a single ZIP archive.',
    kind: 'source',
    category: 'web-app',
    language: 'Python',
    topics: ['csv', 'docx', 'exporter', 'fastapi', 'google-docs', 'google-sheets', 'python'],
    featured: false,
    action: {
      label: 'View source on GitHub',
      href: 'https://github.com/fathulfahmy/google-doc-sheet-bypass',
      kind: 'source',
    },
    sourceUrl: repoSource('google-doc-sheet-bypass'),
    cover: '/images/work/google-doc-sheet-bypass.png',
  },
  {
    slug: 'face-recognition',
    startDate: '2025-10-07',
    endDate: '2025-10-07',
    title: 'Face Recognition',
    tagline: 'Live webcam face recognition with two interchangeable engines.',
    summary:
      'Real-time face recognition built with OpenCV, YOLO person detection and face_recognition, with a DeepFace alternative.',
    kind: 'source',
    category: 'script',
    language: 'Python',
    topics: ['computer-vision', 'deepface', 'face-recognition', 'opencv', 'python', 'webcam'],
    featured: false,
    action: {
      label: 'View source on GitHub',
      href: 'https://github.com/fathulfahmy/face-recognition',
      kind: 'source',
    },
    sourceUrl: repoSource('face-recognition'),
    cover: '/images/work/face-recognition.png',
  },
  {
    slug: 'event-management-system',
    startDate: '2023-12',
    endDate: '2024-03',
    title: 'Event Management System',
    tagline: 'PHP and MySQL esports event management on the web.',
    summary:
      'A web-based esports event management system in PHP and MySQL for publishing events, handling registrations and managing participants.',
    kind: 'source',
    category: 'web-app',
    language: 'PHP',
    topics: ['crud', 'esports', 'event-management', 'javascript', 'mysql', 'php'],
    featured: false,
    action: {
      label: 'View source on GitHub',
      href: 'https://github.com/fathulfahmy/event-management-system',
      kind: 'source',
    },
    sourceUrl: repoSource('event-management-system'),
    cover: '/images/work/event-management-system.png',
  },
  {
    slug: 'debt-collector',
    startDate: '2024-12-27',
    endDate: '2024-12-27',
    title: 'Debt Collector',
    tagline: 'An Android app for tracking money owed to you.',
    summary:
      'An Android app for tracking money owed to you, with ongoing and collected debt lists backed by Firebase Realtime Database.',
    kind: 'source',
    category: 'mobile',
    language: 'Java',
    topics: ['android', 'debt-tracker', 'firebase', 'java', 'personal-finance'],
    featured: false,
    action: {
      label: 'View source on GitHub',
      href: 'https://github.com/fathulfahmy/debt-collector',
      kind: 'source',
    },
    sourceUrl: repoSource('debt-collector'),
    cover: '/images/work/debt-collector.png',
  },
  {
    slug: 'css',
    startDate: '2025-03-29',
    endDate: '2025-03-29',
    title: 'CSS',
    tagline: 'Catppuccin palettes as ready-to-use CSS stylesheets.',
    summary:
      'The Catppuccin color palette as ready-to-use CSS stylesheets and example pages for all four flavors.',
    kind: 'source',
    category: 'library',
    language: 'CSS',
    topics: ['catppuccin', 'color-palette', 'css', 'frappe', 'latte', 'macchiato', 'mocha'],
    featured: false,
    action: {
      label: 'View source on GitHub',
      href: 'https://github.com/fathulfahmy/css',
      kind: 'source',
    },
    sourceUrl: repoSource('css'),
    cover: '/images/work/css.png',
  },
  {
    slug: 'corporate-website-cms',
    startDate: '2024-07-07',
    endDate: '2024-07-07',
    title: 'Corporate Website CMS',
    tagline: 'Laravel and Filament CMS for a research corporate site.',
    summary:
      'A Laravel and Filament content management system for a corporate research website with blogs, projects, workshops, researchers and sponsors.',
    kind: 'source',
    category: 'web-app',
    language: 'PHP',
    topics: ['cms', 'corporate-website', 'filament', 'laravel', 'livewire', 'php'],
    featured: false,
    action: {
      label: 'View source on GitHub',
      href: 'https://github.com/fathulfahmy/corporate-website-cms',
      kind: 'source',
    },
    sourceUrl: repoSource('corporate-website-cms'),
    cover: '/images/work/corporate-website-cms.png',
  },
]

const WORK_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const

function formatWorkMonth(value: string): string {
  const [year, month] = value.split('-')
  const label = WORK_MONTHS[Number(month) - 1] ?? ''
  return `${label} ${year}`
}

export function formatWorkDate(work: Pick<Work, 'startDate' | 'endDate'>): string {
  const start = formatWorkMonth(work.startDate)
  if (!work.endDate) return `${start} – Present`
  if (work.endDate.slice(0, 7) === work.startDate.slice(0, 7)) return start
  return `${start} – ${formatWorkMonth(work.endDate)}`
}

function workSortKey(work: Work): string {
  if (!work.endDate) return '9999-12-31'
  return work.endDate.length === 7 ? `${work.endDate}-31` : work.endDate
}

function compareWorkByDateDesc(a: Work, b: Work): number {
  const byDate = workSortKey(b).localeCompare(workSortKey(a))
  return byDate !== 0 ? byDate : a.title.localeCompare(b.title)
}

export const workEntries: Work[] = [...workProjects].sort(compareWorkByDateDesc)

export function getWorkBySlug(slug: string): Work | undefined {
  return workEntries.find((entry) => entry.slug === slug)
}

export function getFeaturedWork(): Work[] {
  return workEntries.filter((entry) => entry.featured)
}

export function getWorkNumber(slug: string): number | undefined {
  const index = workEntries.findIndex((entry) => entry.slug === slug)
  return index === -1 ? undefined : index + 1
}

export function formatWorkNumber(position: number): string {
  return formatNumber(position)
}

export function workPath(slug: string): string {
  return `/work/${slug}`
}

export const workCount = workEntries.length

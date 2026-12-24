// Work registry: the single source of truth for the 25 public projects.
// Markdown case studies live at src/content/work/<slug>.md.
// Order here defines the curated list order and catalogue numbering (01 / 25).

export type ActionKind = 'website' | 'npm' | 'marketplace' | 'source'

export interface Work {
  slug: string
  title: string
  /** One short line for cards. */
  tagline: string
  /** 1–2 sentences; used for meta descriptions. */
  summary: string
  /** Icon + fallback wording family. Mirrors action.kind. */
  kind: ActionKind
  /** Primary language from GitHub; omitted where GitHub reports none. */
  language?: string
  /** Meaningful tags shown on the detail page. */
  topics: string[]
  /** Exactly three entries are true. */
  featured: boolean
  action: { label: string; href: string; kind: ActionKind }
  /** GitHub repository URL. All 25 entries are backed by a repo. */
  sourceUrl?: string
  cover: string
  gallery?: { src: string; alt: string }[]
}

/** Fallback action wording per spec section 3.2 when no label is authored. */
export const FALLBACK_ACTION_LABELS: Record<ActionKind, string> = {
  website: 'Visit website',
  npm: 'Install from npm',
  marketplace: 'Install in VS Code',
  source: 'View source on GitHub',
}

/** Returns the authored action label, or the spec fallback if it is blank. */
export function resolveActionLabel(action: Pick<Work['action'], 'kind' | 'label'>): string {
  const label = action.label.trim()
  return label.length > 0 ? label : FALLBACK_ACTION_LABELS[action.kind]
}

const GITHUB = 'https://github.com/fathulfahmy'

function repoSource(slug: string): string {
  return `${GITHUB}/${slug}`
}

function githubPages(slug: string): string {
  return `https://fathulfahmy.github.io/${slug}/`
}

// Drafted taglines, summaries and topics are derived from each repository's
// README and GitHub metadata. REVIEW(copy): tagline/summary wording is ours and
// can be edited without touching any component.
export const workEntries: Work[] = [
  {
    slug: 'aio-usb-drive',
    title: 'AIO USB Drive',
    tagline: 'Build one multiboot USB for rescue, repair and installs.',
    summary:
      'A curated collection of diagnostic, rescue and installer tools for building an all-in-one multiboot USB drive with Ventoy.',
    kind: 'website',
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
    title: 'Lunar Keymap',
    tagline: 'LunarVim-inspired keybindings for VS Code.',
    summary:
      'A VS Code extension that brings a LunarVim-inspired, keyboard-driven workflow with Vim and Which Key keybindings.',
    kind: 'marketplace',
    topics: ['keybindings', 'keymap', 'lunarvim', 'vim', 'vscode-extension'],
    featured: true,
    action: {
      label: 'Install in VS Code',
      href: 'https://marketplace.visualstudio.com/items?itemName=fathulfahmy.lunarkeymap',
      kind: 'marketplace',
    },
    sourceUrl: repoSource('lunarkeymap'),
    cover: '/images/work/lunarkeymap.png',
  },
  {
    slug: 'kintool',
    title: 'Kintool',
    tagline: 'One toolkit for Kintone JavaScript customization.',
    summary:
      'A toolkit for Kintone JavaScript customization that bundles a unified API, UI components and REST API client helpers into one library.',
    kind: 'npm',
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
    title: 'Min Keyboard Tester',
    tagline: 'Press a key, see it light up on screen.',
    summary:
      'A minimal web app for testing keyboard keys, with sound, timeout highlighting, dark mode and a full on-screen keyboard.',
    kind: 'website',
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
    title: 'Corne Keyboard',
    tagline: 'QMK and Vial firmware for the Corne split keyboard.',
    summary:
      'Compiled QMK and Vial firmware plus keymap files for the Corne (CRKBD) rev1 split keyboard.',
    kind: 'website',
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
    title: 'Dotfiles WSL',
    tagline: 'A keyboard-driven Windows and WSL desktop setup.',
    summary:
      'Personal Windows Subsystem for Linux dotfiles covering GlazeWM, Neovim, Vim, VS Code, Windows Terminal and Zsh.',
    kind: 'website',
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
    title: 'Dotfiles Linux',
    tagline: 'An X11 desktop built around i3, XFCE and Neovim.',
    summary:
      'Personal Linux dotfiles for an X11 desktop built around i3, XFCE, Neovim, Rofi, Alacritty, Dunst, Picom and Zsh.',
    kind: 'website',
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
    title: 'JS Mini Projects',
    tagline: 'Nine small vanilla JavaScript UI components.',
    summary:
      'A collection of small vanilla JavaScript UI components styled with Tailwind CSS, from carousels and sidebars to a counter and video backdrop.',
    kind: 'website',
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
    title: 'Roadmap.sh Full Stack',
    tagline: 'Notes and exercises from the roadmap.sh full stack path.',
    summary:
      'Learning notes and code exercises following the roadmap.sh full stack developer path, from static sites and Node.js to PostgreSQL, AWS and Linux.',
    kind: 'website',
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
    title: 'University Courses',
    tagline: 'Lab exercises, assignments and cheatsheets from CS courses.',
    summary:
      'A collection of lab exercises, assignments and cheatsheets from university computer science courses covering assembly, data structures, OOP, C++, Java and web programming.',
    kind: 'website',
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
    title: 'GitHub Template',
    tagline: 'A ready-made repository template with community health files.',
    summary:
      'A GitHub repository template with issue and pull request templates, contributing guide, security policy, code of conduct and EditorConfig.',
    kind: 'source',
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
    title: 'Pose Detection',
    tagline: 'Real-time pose landmarks from a webcam.',
    summary:
      'Real-time pose detection and landmark tracking on webcam video using MediaPipe and OpenCV.',
    kind: 'source',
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
    title: 'YAML',
    tagline: 'Catppuccin colors as reusable YAML anchors.',
    summary:
      'The Catppuccin color palette exposed as YAML anchors, with a Whiskers template for regenerating the themed YAML.',
    kind: 'source',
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
    title: 'Urus Masjid',
    tagline: 'Mosque management for donations, spending and supplies.',
    summary:
      'A mosque management system built with Laravel, Filament and Livewire for tracking donations, spending, supplies, appliances and galleries.',
    kind: 'source',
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
    title: 'The Breathing App',
    tagline: 'Guided breathing exercises with progress records.',
    summary:
      'A cross-platform .NET MAUI app that guides users through breathing exercises and tracks their progress.',
    kind: 'source',
    language: 'LLVM',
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
    title: 'The Barter App',
    tagline: 'A mobile marketplace for swapping services.',
    summary:
      'An Expo React Native app for exchanging services through barter, with chat, payments, reviews and transaction tracking.',
    kind: 'source',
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
    title: 'The Barter App Backend',
    tagline: 'Laravel REST API and admin panel for The Barter App.',
    summary:
      'A Laravel REST API and Filament admin panel that powers The Barter App, with Sanctum auth, Stripe payments and Stream Chat.',
    kind: 'source',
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
    title: 'Minbar',
    tagline: 'A compact top bar widget pack for GlazeWM and Zebar.',
    summary: 'A minimal Zebar widget pack for GlazeWM that adds a clean, compact top bar.',
    kind: 'source',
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
    title: 'Medical Imaging Agent',
    tagline: 'Local LLM analysis of medical images into structured findings.',
    summary:
      'A FastAPI service that uses a local Ollama model through LangChain to analyze medical images into structured radiology findings.',
    kind: 'source',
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
    title: 'Google Doc Sheet Bypass',
    tagline: 'Download public Google Docs and Sheets as files.',
    summary:
      'A FastAPI web app that downloads public Google Docs and Sheets as Word and CSV files in a single ZIP archive.',
    kind: 'source',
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
    title: 'Face Recognition',
    tagline: 'Live webcam face recognition with two interchangeable engines.',
    summary:
      'Real-time face recognition built with OpenCV, YOLO person detection and face_recognition, with a DeepFace alternative.',
    kind: 'source',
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
    title: 'Event Management System',
    tagline: 'PHP and MySQL esports event management on the web.',
    summary:
      'A web-based esports event management system in PHP and MySQL for publishing events, handling registrations and managing participants.',
    kind: 'source',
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
    title: 'Debt Collector',
    tagline: 'An Android app for tracking money owed to you.',
    summary:
      'An Android app for tracking money owed to you, with ongoing and collected debt lists backed by Firebase Realtime Database.',
    kind: 'source',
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
    title: 'CSS',
    tagline: 'Catppuccin palettes as ready-to-use CSS stylesheets.',
    summary:
      'The Catppuccin color palette as ready-to-use CSS stylesheets and example pages for all four flavors.',
    kind: 'source',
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
    title: 'Corporate Website CMS',
    tagline: 'Laravel and Filament CMS for a research corporate site.',
    summary:
      'A Laravel and Filament content management system for a corporate research website with blogs, projects, workshops, researchers and sponsors.',
    kind: 'source',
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

/** Returns the entry for a slug, or undefined when the slug is unknown. */
export function getWorkBySlug(slug: string): Work | undefined {
  return workEntries.find((entry) => entry.slug === slug)
}

/** Returns the three featured entries in curated registry order. */
export function getFeaturedWork(): Work[] {
  return workEntries.filter((entry) => entry.featured)
}

/** 1-based catalogue number (position in workEntries), or undefined for unknown slugs. */
export function getWorkNumber(slug: string): number | undefined {
  const index = workEntries.findIndex((entry) => entry.slug === slug)
  return index === -1 ? undefined : index + 1
}

/** Formats a 1-based catalogue number as the two-digit "NN" used in "NN / 25". */
export function formatWorkNumber(position: number): string {
  return String(position).padStart(2, '0')
}

/** All work page paths, e.g. "/work/kintool". */
export function workPath(slug: string): string {
  return `/work/${slug}`
}

// Re-exported for convenience so callers can build GitHub links if needed.
export const workCount = workEntries.length
export { GITHUB as githubProfileUrl, githubPages, repoSource }

// Site identity, navigation, socials and drafted page copy.
// All copy marked REVIEW(copy) / TODO(placeholder) is a first draft from public
// facts and is meant to be edited freely by Fathul without touching any
// component code.

export interface NavItem {
  label: string
  href: string
}

export interface SocialLink {
  label: string
  href: string
}

export const site = {
  name: 'Fathul Fahmy',
  role: 'Full Stack AI Engineer',
  location: 'Malaysia',
  email: 'contact@fathulfahmy.com',
  github: 'https://github.com/fathulfahmy',
  linkedin: 'https://linkedin.com/in/fathulfahmy',

  // REVIEW(copy) TODO(placeholder): one-sentence positioning line for the home splash.
  positioningLine:
    'I build practical web, mobile and AI tools — and share them openly on GitHub for anyone to use.',

  // REVIEW(copy) TODO(placeholder): short footer line shown beside the hiring link.
  footerLine:
    "I'm Fathul, a Full Stack AI Engineer in Malaysia building open, useful tools for the web.",

  // REVIEW(copy) TODO(placeholder): quiet hiring ask in the footer (link text, not a banner).
  hiringAsk: 'Want to work together?',

  // REVIEW(copy) TODO(placeholder): 3-paragraph bio for the About page, drafted
  // only from public profile and repository facts. No employer details invented.
  bio: [
    "Hi, I'm Fathul Fahmy — a Full Stack AI Engineer based in Malaysia. I like working across the whole stack: TypeScript and JavaScript on the front end; Java and Spring Boot as well as Laravel and PHP on the server; Python and FastAPI for data and AI services; and React Native, Android and .NET MAUI for mobile.",
    "I'm currently an AI Engineer at DHL IT Services, after working as a Full Stack AI Engineer at AsiaQuest. Alongside that, I've been freelancing and building open-source software since 2023 — most of the projects you'll find here started there.",
    'I enjoy small, sharp tools that solve a real problem: a VS Code extension for keyboard-driven editing, an npm toolkit for Kintone customization, firmware for split keyboards, and a growing set of local-first AI experiments. This site is where I share them.',
  ],

  nav: [
    { label: 'Home', href: '/' },
    { label: 'Work', href: '/work' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ] satisfies NavItem[],

  socials: [
    { label: 'GitHub', href: 'https://github.com/fathulfahmy' },
    { label: 'LinkedIn', href: 'https://linkedin.com/in/fathulfahmy' },
  ] satisfies SocialLink[],
} as const

export const navItems: NavItem[] = site.nav.map((item) => ({ ...item }))

export const socialLinks: SocialLink[] = site.socials.map((item) => ({ ...item }))

// REVIEW(copy) TODO(placeholder): hand-written meta descriptions and intros per
// spec section 6. Titles are composed from `site.name` via `siteTitles`.
export const seoDescriptions = {
  home: 'Portfolio of Fathul Fahmy, a Full Stack AI Engineer in Malaysia building web, mobile and AI tools — including VS Code extensions, npm packages and open-source projects.',
  work: 'Browse all 25 projects by Fathul Fahmy: web tools, a VS Code extension, an npm package, AI services, mobile apps and open-source starter kits.',
  about:
    'About Fathul Fahmy: Full Stack AI Engineer in Malaysia with experience at DHL IT Services, AsiaQuest and Webby, plus the tools and technologies he works with.',
  contact:
    'Get in touch with Fathul Fahmy for freelance work, roles or collaboration. Email contact@fathulfahmy.com directly or use the contact form.',
} as const satisfies Record<'home' | 'work' | 'about' | 'contact', string>

// REVIEW(copy) TODO(placeholder): one-line intro above the Work grid.
export const workIntro =
  "A look at what I've built and shared — from a rescue USB builder and a VS Code extension to an npm toolkit and production web systems."

// REVIEW(copy) TODO(placeholder): one-line intro on the Contact page.
export const contactIntro =
  "Have a project, a role or just a question? Send me a note below, or email me directly — I'd love to hear from you."

/** Document titles (spec section 6), composed from the shared site name. */
export const siteTitles = {
  home: `${site.name} — ${site.role}`,
  /** Inner page title, e.g. "Work — Fathul Fahmy". */
  page: (page: string) => `${page} — ${site.name}`,
  /** Work detail title keeps the em dash separator, e.g. "Kintool — Fathul Fahmy". */
  workDetail: (title: string) => `${title} — ${site.name}`,
} as const

// REVIEW(copy) TODO(placeholder): 404 copy.
export const notFoundMeta = {
  title: siteTitles.page('Page not found'),
  description: "We couldn't find that page. Explore Fathul Fahmy's projects or head back home.",
} as const

/**
 * Share-card copy for the static pages, shared with `scripts/generate-og.ts`
 * so OG plates and page metadata are edited in the same place.
 * REVIEW(copy) TODO(placeholder): drafted OG eyebrow/subtitle phrasing.
 */
export const staticOgCopy = {
  home: {
    eyebrow: `${site.role} — ${site.location}`,
    title: site.name,
    subtitle: site.positioningLine,
  },
  work: {
    title: 'Projects',
    subtitle: workIntro,
  },
  about: {
    eyebrow: 'About · A little about me',
    title: 'About',
    subtitle: `${site.role} in ${site.location}, building and sharing practical tools across the stack.`,
  },
  contact: {
    eyebrow: 'Contact · Get in touch',
    title: 'Contact',
    subtitle: contactIntro,
  },
} as const

// Site identity, navigation, socials and drafted page copy.
// All copy marked REVIEW(copy) is a first draft from public facts and is meant
// to be edited freely by Fathul without touching any component code.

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

  // REVIEW(copy): one-sentence positioning line for the home splash.
  positioningLine:
    'I build practical web, mobile and AI tools across the stack, and share them openly on GitHub.',

  // REVIEW(copy): short footer line shown beside the quiet hiring link.
  footerLine: 'Full Stack AI Engineer in Malaysia, building useful and open tools for the web.',

  // REVIEW(copy): quiet hiring ask in the footer (link text, not a banner).
  hiringAsk: 'Want to work together?',

  // REVIEW(copy): 3-paragraph bio for the About page, drafted only from
  // public profile and repository facts. No employer details invented.
  bio: [
    "I'm Fathul Fahmy, a Full Stack AI Engineer based in Malaysia. My work spans the whole stack: TypeScript and JavaScript on the front end, Laravel and PHP on the server, Python and FastAPI for data and AI services, and React Native, Android and .NET MAUI for mobile.",
    "I'm currently an AI Engineer at DHL IT Services, after working as a Full Stack AI Engineer at AsiaQuest. Alongside that I've been a freelance and open-source software engineer since 2023, which is where most of the projects on this site come from.",
    'I like small, sharp tools that solve a clear problem — a VS Code extension for keyboard-driven editing, an npm toolkit for Kintone customization, firmware for split keyboards, and a growing set of local-first AI experiments. This site collects those projects and the notes behind them.',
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

// REVIEW(copy): hand-written meta descriptions and intros per spec section 6.
// Titles are composed by the routes ("<Page> - Fathul Fahmy").
export const seoDescriptions = {
  home: 'Portfolio of Fathul Fahmy, a Full Stack AI Engineer in Malaysia building web, mobile and AI tools — including VS Code extensions, npm packages and open-source projects.',
  work: 'Browse all 25 projects by Fathul Fahmy: web tools, a VS Code extension, an npm package, AI services, mobile apps and open-source starter kits.',
  about:
    'About Fathul Fahmy: Full Stack AI Engineer in Malaysia with experience at DHL IT Services, AsiaQuest and Webby, plus the tools and technologies he works with.',
  contact:
    'Get in touch with Fathul Fahmy for freelance work, roles or collaboration. Email contact@fathulfahmy.com directly or use the contact form.',
} as const satisfies Record<'home' | 'work' | 'about' | 'contact', string>

// REVIEW(copy): one-line intro above the Work grid.
export const workIntro =
  'Selected and open-source projects, from a rescue USB builder to an npm toolkit and production web systems.'

// REVIEW(copy): one-line intro on the Contact page.
export const contactIntro =
  'Have a project, role or question in mind? Send a message with the form or email me directly.'

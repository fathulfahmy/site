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

  positioningLine:
    'I build useful web, mobile and AI tools, and share them openly on GitHub for anyone to use.',

  footerLine:
    "I'm Fathul, a Full Stack AI Engineer in Malaysia building open, useful tools for the web.",

  hiringAsk: 'Want to work together?',

  bio: [
    "Hi, I'm Fathul Fahmy, a Full Stack AI Engineer based in Malaysia. I like working across the whole stack. I build interfaces with TypeScript and JavaScript, and backends with Java, Spring Boot, Laravel and PHP. For data and AI I work with Python and FastAPI, and for mobile I build with React Native, Android and .NET MAUI.",
    "I'm currently an AI Engineer at DHL IT Services, after working as a Full Stack AI Engineer at AsiaQuest. Alongside that, I've been freelancing and building open-source software since 2023, and most of the projects you'll find here started there.",
    'I enjoy building small, useful tools that solve a real problem, like a VS Code extension for keyboard-driven editing, an npm toolkit for Kintone customization, firmware for split keyboards, and a growing set of local-first AI experiments. This site is where I share them.',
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

export const seoDescriptions = {
  home: 'Portfolio of Fathul Fahmy, a Full Stack AI Engineer in Malaysia building web, mobile and AI tools including VS Code extensions, npm packages and open-source projects.',
  work: 'Browse all 25 projects by Fathul Fahmy, including web tools, a VS Code extension, an npm package, AI services, mobile apps and open-source starter kits.',
  about:
    'About Fathul Fahmy, a Full Stack AI Engineer in Malaysia with experience at DHL IT Services, AsiaQuest and Webby, plus the tools and technologies he works with.',
  contact:
    'Get in touch with Fathul Fahmy for freelance work, roles or collaboration. Email contact@fathulfahmy.com directly or use the contact form.',
} as const satisfies Record<'home' | 'work' | 'about' | 'contact', string>

export const workIntro =
  "Here's what I've built and shared, from a rescue USB builder and a VS Code extension to an npm toolkit and full-stack web apps."

export const contactIntro =
  "Have a project, a role or just a question? Send me a note below, or email me directly. I'd love to hear from you."

export const siteTitles = {
  home: `${site.name} | ${site.role}`,

  page: (page: string) => `${page} | ${site.name}`,

  workDetail: (title: string) => `${title} | ${site.name}`,
} as const

export const notFoundMeta = {
  title: siteTitles.page('Page not found'),
  description: "We couldn't find that page. Explore Fathul Fahmy's projects or head back home.",
} as const

export const staticOgCopy = {
  home: {
    eyebrow: `${site.role} · ${site.location}`,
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

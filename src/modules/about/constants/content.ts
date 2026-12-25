import { siteTitles } from '../../../content/site.ts'

export const aboutMeta = {
  title: siteTitles.page('About'),
  path: '/about',
  image: '/og/about.png',
  type: 'website',
} as const

export const aboutCopy = {
  title: { lead: 'Ab', accent: 'out' },

  lede: "A little more about me, where I've worked, what I build, and the tools I reach for every day.",
  sections: {
    profile: 'A little about me',
    experience: "Where I've worked",
    skills: 'What I work with',
  },
  figure: {
    index: 'Fig. 01',

    caption: 'Fathul Fahmy, Malaysia',
  },

  portrait: {
    src: '/images/me.jpg',
    width: 800,
    height: 1000,
    alt: 'Portrait of Fathul Fahmy',
  },
} as const

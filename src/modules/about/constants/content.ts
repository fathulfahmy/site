import { siteTitles } from '../../../content/site.ts'

export const aboutMeta = {
  title: siteTitles.page('About'),
  path: '/about',
  image: '/og/about.png',
  type: 'website',
} as const

export const aboutCopy = {
  title: { lead: 'Ab', accent: 'out' },

  lede: 'My background, experience and the tools I work with.',
  sections: {
    profile: 'Profile',
    experience: 'Experience',
    skills: 'Skills',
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

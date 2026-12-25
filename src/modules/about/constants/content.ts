// About page copy and route metadata. Everything marked REVIEW(copy) is a
// first draft that Fathul can edit freely without touching component code.
import { siteTitles } from '../../../content/site.ts'

export const aboutMeta = {
  title: siteTitles.page('About'),
  path: '/about',
  image: '/og/about.png',
  type: 'website',
} as const

export const aboutCopy = {
  eyebrow: { lead: 'A little about me', trail: 'About' },
  // H1 rendered from explicit parts (see AboutPage).
  title: { lead: 'Ab', accent: 'out' },
  // REVIEW(copy) TODO(placeholder): one-line lede under the H1.
  lede: 'A little more about me — where I’ve worked, what I build, and the tools I reach for every day.',
  sections: {
    profile: 'A little about me',
    experience: "Where I've worked",
    skills: 'What I work with',
  },
  figure: {
    index: 'Fig. 01',
    // REVIEW(copy) TODO(placeholder): caption under the portrait plate.
    caption: 'Fathul Fahmy, Malaysia',
  },
  // Real portrait photo committed at public/images/me.jpg (800×1000, 4:5).
  // The alt text describes the portrait and stays meaningful when swapped.
  portrait: {
    src: '/images/me.jpg',
    width: 800,
    height: 1000,
    alt: 'Portrait of Fathul Fahmy',
  },
} as const

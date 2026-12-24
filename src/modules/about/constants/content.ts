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
  eyebrow: { lead: 'Profile', trail: 'Index' },
  // H1 rendered as roman "Ab" + italic blue accent "out" (see AboutPage).
  title: { lead: 'Ab', accent: 'out' },
  // REVIEW(copy) TODO(placeholder): one-line lede under the H1.
  lede: 'The longer version of the short story — where I’ve worked, what I build, and the tools I reach for.',
  sections: {
    profile: 'Profile',
    experience: 'Experience',
    skills: 'Skills',
  },
  figure: {
    index: 'Fig. 01',
    // REVIEW(copy) TODO(placeholder): caption under the portrait plate.
    caption: 'Fathul Fahmy, Malaysia',
  },
  // TODO(placeholder): /images/me.jpg is an art-directed "FF" monogram plate
  // until a real portrait is supplied — replace that one file, nothing else.
  // The alt text describes the real portrait, so it stays meaningful and
  // unchanged when the photo is swapped.
  portrait: {
    src: '/images/me.jpg',
    width: 800,
    height: 1000,
    alt: 'Portrait of Fathul Fahmy',
  },
} as const

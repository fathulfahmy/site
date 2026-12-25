import { site } from '../../../content/site.ts'
import { type Work, getFeaturedWork, workCount } from '../../../content/work.ts'

export interface WordmarkLine {
  text: string
}

export interface HomeCta {
  label: string

  to: '/work' | '/about'
  variant: 'primary' | 'secondary'
}

export interface HomeSplashModel {
  eyebrow: string

  wordmark: WordmarkLine[]
  positioning: string
  ctas: HomeCta[]
}

export function wordmarkLines(name: string): WordmarkLine[] {
  const words = name.trim().split(/\s+/).filter(Boolean)
  return words.map((text) => ({ text }))
}

export const homeSplash: HomeSplashModel = {
  eyebrow: `${site.role} · ${site.location}`,
  wordmark: wordmarkLines(site.name),
  positioning: site.positioningLine,
  ctas: [
    { label: 'See my work', to: '/work', variant: 'primary' },
    { label: 'About me', to: '/about', variant: 'secondary' },
  ],
}

export interface FeaturedHomeWork {
  work: Work
}

export function getFeaturedHomeWork(): FeaturedHomeWork[] {
  return getFeaturedWork().map((work) => ({ work }))
}

export const homeEntryCount = workCount

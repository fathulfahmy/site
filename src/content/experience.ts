// Real experience timeline (spec section 2.4) and skills groups transcribed
// from the public GitHub profile README (C:\dev\fathulfahmy).

export interface ExperienceEntry {
  role: string
  organisation: string
  period: string
  /** Optional one-line factual description; intentionally omitted where no public source exists. */
  description?: string
}

export interface SkillGroup {
  id: string
  label: string
  items: string[]
}

export const experienceEntries: ExperienceEntry[] = [
  {
    role: 'AI Engineer',
    organisation: 'DHL IT Services',
    period: '2026 – Present',
  },
  {
    role: 'Full Stack AI Engineer',
    organisation: 'AsiaQuest',
    period: '2025 – 2026',
  },
  {
    role: 'Software Engineer',
    organisation: 'Freelance / Open Source',
    period: '2023 – Present',
  },
  {
    role: 'Full Stack Developer',
    organisation: 'Webby',
    period: '2023',
  },
]

// Alias kept for consumers that prefer the shorter name.
export const experience: ExperienceEntry[] = experienceEntries

// Exact technology lists from the profile README "Tech Stack" table.
export const skillGroups: SkillGroup[] = [
  {
    id: 'languages',
    label: 'Languages',
    items: ['Java', 'Python', 'TypeScript', 'JavaScript', 'PHP', 'HTML', 'CSS', 'C', 'C++', 'C#'],
  },
  {
    id: 'frontend',
    label: 'Frontend',
    items: ['React', 'Vue', 'Astro', 'jQuery', 'Tailwind CSS', 'Sass', 'Bootstrap', 'Alpine.js'],
  },
  {
    id: 'backend',
    label: 'Backend',
    items: ['Spring Boot', 'FastAPI', 'Laravel', 'Node.js', '.NET'],
  },
  {
    id: 'mobile',
    label: 'Mobile',
    items: ['React Native', 'Android'],
  },
  {
    id: 'data',
    label: 'Databases',
    items: ['Oracle', 'PostgreSQL', 'MySQL', 'Firebase'],
  },
  {
    id: 'devops',
    label: 'DevOps',
    items: [
      'Google Cloud Platform (GCP)',
      'Amazon Web Services (AWS)',
      'Microsoft Azure',
      'Openshift',
      'GitHub Actions',
      'Cloudflare',
      'Kubernetes',
      'Helm',
      'Docker',
    ],
  },
  {
    id: 'tools',
    label: 'Tools',
    items: ['Visual Studio Code', 'Opencode', 'Postman', 'Figma', 'Windows', 'WSL', 'Linux'],
  },
]

// Alias for consumers expecting "skills".
export const skills: SkillGroup[] = skillGroups

import type { ContactPayload } from './validation.ts'

export interface EmailJsConfig {
  serviceId: string
  templateId: string
  publicKey: string
}

export type EmailJsEnvKey =
  'VITE_EMAILJS_SERVICE_ID' | 'VITE_EMAILJS_TEMPLATE_ID' | 'VITE_EMAILJS_PUBLIC_KEY'

export type EmailJsEnv = Partial<Record<EmailJsEnvKey, string | undefined>>

export const EMAILJS_ENV_KEYS: Record<keyof EmailJsConfig, EmailJsEnvKey> = {
  serviceId: 'VITE_EMAILJS_SERVICE_ID',
  templateId: 'VITE_EMAILJS_TEMPLATE_ID',
  publicKey: 'VITE_EMAILJS_PUBLIC_KEY',
}

export const EMAILJS_RATE_LIMIT_MS = 1000

export function currentTimeMs(): number {
  return Date.now()
}

export const EMAILJS_SEND_TIMEOUT_MS = 20_000

const EMAILJS_ID_PATTERN = /^[A-Za-z0-9_-]+$/
const PLACEHOLDER_TOKENS = new Set([
  'your',
  'placeholder',
  'changeme',
  'change',
  'replace',
  'replaceme',
  'dummy',
  'todo',
  'fixme',
  'example',
  'sample',
  'mock',
  'fake',
  'none',
  'null',
  'undefined',
  'test',
  'testing',
  'insert',
  'enter',
  'fill',
  'here',
])

const PLACEHOLDER_SUFFIX = /[_-](?:id|key|here)$/

export function isPlaceholderEmailJsValue(value: string | null | undefined): boolean {
  if (typeof value !== 'string') return true
  const trimmed = value.trim()
  if (trimmed.length === 0) return true
  if (!EMAILJS_ID_PATTERN.test(trimmed)) return true

  const lower = trimmed.toLowerCase()
  if (lower.startsWith('your')) return true
  if (/x{3,}/.test(lower)) return true
  if (PLACEHOLDER_SUFFIX.test(lower)) return true

  const tokens = lower.split(/[^a-z]+/).filter(Boolean)

  if (tokens.length === 0) return true
  return tokens.some((token) => PLACEHOLDER_TOKENS.has(token))
}

function readBuildEnv(): EmailJsEnv {
  return (import.meta.env as unknown as EmailJsEnv | undefined) ?? {}
}

export function readEmailJsConfig(env?: EmailJsEnv): EmailJsConfig | null {
  const source = env ?? readBuildEnv()
  const serviceId = source.VITE_EMAILJS_SERVICE_ID?.trim() ?? ''
  const templateId = source.VITE_EMAILJS_TEMPLATE_ID?.trim() ?? ''
  const publicKey = source.VITE_EMAILJS_PUBLIC_KEY?.trim() ?? ''

  if (
    isPlaceholderEmailJsValue(serviceId) ||
    isPlaceholderEmailJsValue(templateId) ||
    isPlaceholderEmailJsValue(publicKey)
  ) {
    return null
  }
  return { serviceId, templateId, publicKey }
}

export class EmailJsSdkLoadError extends Error {
  constructor(options?: ErrorOptions) {
    super('The email service could not be loaded.', options)
    this.name = 'EmailJsSdkLoadError'
  }
}

export class EmailJsTimeoutError extends Error {
  constructor() {
    super('The email service did not respond in time.')
    this.name = 'EmailJsTimeoutError'
  }
}

export type EmailJsSend = (
  serviceId: string,
  templateId: string,
  templateParams: Record<string, unknown>,
  options: { publicKey: string },
) => Promise<unknown>

export interface EmailJsSdk {
  send: EmailJsSend
}

export type EmailJsSdkLoader = () => Promise<EmailJsSdk>

export async function loadEmailJsSdk(): Promise<EmailJsSdk> {
  const mod = await import('@emailjs/browser')
  const send = typeof mod.send === 'function' ? mod.send : mod.default?.send
  if (typeof send !== 'function') {
    throw new Error('The EmailJS SDK did not export send().')
  }
  return {
    send: (serviceId, templateId, templateParams, options) =>
      send(serviceId, templateId, templateParams, options),
  }
}

export interface SendContactEmailOptions {
  loadSdk?: EmailJsSdkLoader
  timeoutMs?: number
}

export async function sendContactEmail(
  config: EmailJsConfig,
  payload: ContactPayload,
  options: SendContactEmailOptions = {},
): Promise<void> {
  const { loadSdk = loadEmailJsSdk, timeoutMs = EMAILJS_SEND_TIMEOUT_MS } = options

  let sdk: EmailJsSdk
  try {
    sdk = await loadSdk()
  } catch (cause) {
    throw new EmailJsSdkLoadError({ cause })
  }

  const templateParams = {
    email: payload.email,
    subject: payload.subject,
    message: payload.message,
  }

  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    await Promise.race([
      sdk.send(config.serviceId, config.templateId, templateParams, {
        publicKey: config.publicKey,
      }),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new EmailJsTimeoutError()), timeoutMs)
      }),
    ])
  } finally {
    if (timer !== undefined) clearTimeout(timer)
  }
}

export function describeMissingConfigMessage(contactEmail: string): string {
  return `The contact form isn't connected to the email service yet, so your message wasn't sent. Please email ${contactEmail} directly using the options below.`
}

export function describeRateLimitMessage(contactEmail: string): string {
  return `You're sending messages a little too quickly. The email service allows one per second. Wait a moment and try again, or email ${contactEmail} directly using the options below.`
}

function isNamedError(error: unknown, name: string): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    (error as { name?: unknown }).name === name
  )
}

function readErrorStatus(error: unknown): number | undefined {
  if (typeof error === 'object' && error !== null && 'status' in error) {
    const status = (error as { status?: unknown }).status
    if (typeof status === 'number') return status
  }
  return undefined
}

function readErrorText(error: unknown): string {
  if (typeof error === 'string') return error
  if (error instanceof Error) return error.message
  if (typeof error === 'object' && error !== null && 'text' in error) {
    const text = (error as { text?: unknown }).text
    if (typeof text === 'string') return text
  }
  return ''
}

export function describeContactSendError(error: unknown, contactEmail: string): string {
  const fallback = ` email ${contactEmail} directly using the options below.`

  if (
    error instanceof EmailJsSdkLoadError ||
    isNamedError(error, 'EmailJsSdkLoadError') ||
    isNamedError(error, 'ChunkLoadError')
  ) {
    return `The email service couldn't load, so your message wasn't sent. Check your connection and try again, or${fallback}`
  }

  if (error instanceof EmailJsTimeoutError || isNamedError(error, 'EmailJsTimeoutError')) {
    return `The email service took too long to respond, so your message may not have been sent. Check your connection and try again, or${fallback}`
  }

  const status = readErrorStatus(error)
  const text = readErrorText(error)

  if (status === 429 || /too many requests|rate.?limit/i.test(text)) {
    return describeRateLimitMessage(contactEmail)
  }

  if (
    status === 0 ||
    /failed to fetch|networkerror|network request failed|load failed|err_network|err_internet|timed? ?out|abort/i.test(
      text,
    )
  ) {
    return `Couldn't reach the email service. Check your connection and try again, or${fallback}`
  }

  if (status !== undefined && status >= 500) {
    return `The email service is having trouble right now (error ${status}), so your message wasn't sent. Please try again later, or${fallback}`
  }

  if (status !== undefined && status >= 400) {
    return `The email service rejected the request, so your message wasn't sent. Please try again later, or${fallback}`
  }

  return `Something went wrong and your message wasn't sent. Please try again, or${fallback}`
}

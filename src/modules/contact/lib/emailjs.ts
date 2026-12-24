/**
 * EmailJS boundary for the contact form (spec §2.5).
 *
 * Design rules:
 * - `@emailjs/browser` is referenced only through the dynamic `import()` inside
 *   `loadEmailJsSdk`, so the SDK lands in its own lazy chunk and is fetched
 *   only when a validated, non-honeypot submit actually sends.
 * - Env vars are read at submit time from Vite's build-time `import.meta.env`
 *   (never at module top level) and never leave a missing/placeholder config
 *   reaching the SDK.
 * - Only the three template params `{ email, subject, message }` are passed.
 * - No runtime imports, so `node --test` can import this file directly.
 */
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

/** EmailJS allows one request per second per visitor; kept client-side too. */
export const EMAILJS_RATE_LIMIT_MS = 1000

/**
 * Clock read for the client-side rate-limit window. Lives at module scope so
 * event handlers can call it without tripping React's render-purity lint.
 */
export function currentTimeMs(): number {
  return Date.now()
}

/** A hung SDK request should surface as an error instead of "Sending…" forever. */
export const EMAILJS_SEND_TIMEOUT_MS = 20_000

// Real EmailJS IDs are letters/digits/underscore/hyphen (`service_xxx…`,
// `template_xxx…`, and a random public key). Anything with other characters,
// known filler words, runs of x's, or no letters at all is a placeholder.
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
// `service_id` / `public_key` style names, without flagging random letter runs
// inside a legitimate public key (letters only, no underscore/hyphen).
const PLACEHOLDER_SUFFIX = /[_-](?:id|key|here)$/

/**
 * True for empty, whitespace, malformed, or obvious placeholder values such as
 * `your_service_id`, `YOUR_PUBLIC_KEY`, `xxx`, `changeme`, `<public-key>` or
 * `service_id`.
 */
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
  // No letters at all (e.g. "12345") is not a plausible EmailJS identifier.
  if (tokens.length === 0) return true
  return tokens.some((token) => PLACEHOLDER_TOKENS.has(token))
}

function readBuildEnv(): EmailJsEnv {
  // Vite statically replaces `import.meta.env` at build time. In plain Node
  // (unit tests) it is `undefined`, so `?? {}` keeps this module importable.
  return (import.meta.env as unknown as EmailJsEnv | undefined) ?? {}
}

/**
 * Returns a usable EmailJS config, or `null` when any of the three build-time
 * env vars is missing or still a placeholder. Callers must not import the SDK
 * when this returns `null`.
 */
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

/** Thrown when the lazy SDK chunk cannot be loaded (offline, blocked, bad build). */
export class EmailJsSdkLoadError extends Error {
  constructor(options?: ErrorOptions) {
    super('The email service could not be loaded.', options)
    this.name = 'EmailJsSdkLoadError'
  }
}

/** Thrown when a send attempt exceeds `EMAILJS_SEND_TIMEOUT_MS`. */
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

/**
 * The one and only reference to `@emailjs/browser` in the app. Defining the
 * function does not load the SDK; calling it triggers the dynamic import.
 */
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
  /** Test seam; production always uses the lazy `@emailjs/browser` import. */
  loadSdk?: EmailJsSdkLoader
  timeoutMs?: number
}

/**
 * Loads the SDK (only now), then sends the 3-field payload with the public-key
 * option. Rejects with `EmailJsSdkLoadError` if loading fails, with
 * `EmailJsTimeoutError` if the request hangs, or with the SDK's own error
 * (`EmailJSResponseStatus` has `status` + `text`) on a rejected send.
 */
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

  // Exactly the three template params the EmailJS template maps:
  // {{email}} → Reply-To, {{subject}}, {{message}}.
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
  return `You're sending messages a little too quickly — the email service allows one per second. Wait a moment and try again, or email ${contactEmail} directly using the options below.`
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

/**
 * Maps every EmailJS failure mode (load failure, timeout, offline/DNS/CORS
 * network error, 429 rate limit, 4xx rejection, 5xx outage, unknown) to a
 * plain-language inline message that points at the always-visible fallback.
 */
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

  // EmailJS SDK's own per-visitor limit, or our client-side cooldown.
  if (status === 429 || /too many requests|rate.?limit/i.test(text)) {
    return describeRateLimitMessage(contactEmail)
  }

  // fetch() rejects with a TypeError whose message is browser-specific.
  if (
    status === 0 ||
    /failed to fetch|networkerror|network request failed|load failed|err_network|err_internet|timed? ?out|abort/i.test(
      text,
    )
  ) {
    return `Couldn't reach the email service — check your connection and try again, or${fallback}`
  }

  if (status !== undefined && status >= 500) {
    return `The email service is having trouble right now (error ${status}), so your message wasn't sent. Please try again later, or${fallback}`
  }

  if (status !== undefined && status >= 400) {
    return `The email service rejected the request, so your message wasn't sent. Please try again later, or${fallback}`
  }

  return `Something went wrong and your message wasn't sent. Please try again, or${fallback}`
}
